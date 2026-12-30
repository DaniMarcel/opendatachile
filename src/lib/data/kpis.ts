import { fetchWithFallback } from "./fetcher";
import kpisRaw from "./snapshots/kpis.json";
import type { DataEnvelope, HolidayItem, KpisSnapshot } from "./types";

const kpisSnapshot = kpisRaw as KpisSnapshot;

interface MindicadorResponse {
  fecha?: string;
  uf?: { valor?: number; fecha?: string };
  dolar?: { valor?: number; fecha?: string };
  utm?: { valor?: number; fecha?: string };
  euro?: { valor?: number; fecha?: string };
}

interface BoostrQuakesResponse {
  status?: string;
  data?: Array<{
    date?: string;
    hour?: string;
    place?: string;
    magnitude?: string | number;
    depth?: string;
    latitude?: string | number;
    longitude?: string | number;
    info?: string;
  }>;
}

interface BoostrHolidaysResponse {
  status?: string;
  data?: Array<{
    date?: string;
    title?: string;
    type?: string;
    inalienable?: boolean;
    extra?: string;
  }>;
}

export interface LiveKpisResult {
  economia: DataEnvelope<KpisSnapshot["economia"]>;
  ultimoSismo: DataEnvelope<KpisSnapshot["ultimoSismo"]>;
  proximoFeriado: DataEnvelope<KpisSnapshot["proximoFeriado"]>;
  feriados2027: HolidayItem[];
}

function pickNextHoliday(holidays: HolidayItem[]): HolidayItem {
  const todayIso = new Date().toISOString().slice(0, 10);
  const upcoming = holidays.find((h) => h.date >= todayIso);
  return upcoming || holidays[0];
}

export async function getLiveKpis(): Promise<LiveKpisResult> {
  const [economia, ultimoSismo, holidaysEnv] = await Promise.all([
    fetchWithFallback<MindicadorResponse, KpisSnapshot["economia"]>({
      url: "https://mindicador.cl/api",
      fallback: kpisSnapshot.economia,
      fallbackFetchedAt: kpisSnapshot.updatedAt,
      sourceName: "Banco Central de Chile (vía mindicador.cl)",
      sourceUrl: "https://mindicador.cl/api",
      ttlSeconds: 3600,
      parseAndValidate: (raw) => {
        if (!raw?.uf?.valor || !raw?.dolar?.valor) return null;
        return {
          fecha: raw.fecha || new Date().toISOString(),
          uf: {
            valor: Number(raw.uf.valor),
            fecha: raw.uf.fecha || raw.fecha || kpisSnapshot.economia.uf.fecha,
          },
          dolar: {
            valor: Number(raw.dolar.valor),
            fecha: raw.dolar.fecha || raw.fecha || kpisSnapshot.economia.dolar.fecha,
          },
          utm: {
            valor: Number(raw.utm?.valor || kpisSnapshot.economia.utm.valor),
            fecha: raw.utm?.fecha || kpisSnapshot.economia.utm.fecha,
          },
          euro: {
            valor: Number(raw.euro?.valor || kpisSnapshot.economia.euro.valor),
            fecha: raw.euro?.fecha || kpisSnapshot.economia.euro.fecha,
          },
          ipc: kpisSnapshot.economia.ipc,
          sourceName: "Banco Central de Chile (vía mindicador.cl)",
          sourceUrl: "https://mindicador.cl/api",
        };
      },
    }),

    fetchWithFallback<BoostrQuakesResponse, KpisSnapshot["ultimoSismo"]>({
      url: "https://api.boostr.cl/earthquakes/recent.json",
      fallback: kpisSnapshot.ultimoSismo,
      fallbackFetchedAt: kpisSnapshot.updatedAt,
      sourceName: "Centro Sismológico Nacional (vía Boostr)",
      sourceUrl: "https://api.boostr.cl/earthquakes/recent.json",
      ttlSeconds: 600,
      parseAndValidate: (raw) => {
        const first = Array.isArray(raw?.data) ? raw.data[0] : null;
        if (!first?.place || first.magnitude === undefined) return null;
        return {
          date: String(first.date || ""),
          hour: String(first.hour || ""),
          place: String(first.place),
          magnitude: Number(first.magnitude),
          depth: String(first.depth || ""),
          latitude: Number(first.latitude || 0),
          longitude: Number(first.longitude || 0),
          infoUrl: String(first.info || "https://www.sismologia.cl"),
          sourceName: "Centro Sismológico Nacional (vía Boostr)",
          sourceUrl: "https://api.boostr.cl/earthquakes/recent.json",
        };
      },
    }),

    fetchWithFallback<BoostrHolidaysResponse, HolidayItem[]>({
      url: "https://api.boostr.cl/holidays/2027.json",
      fallback: kpisSnapshot.feriados2027,
      fallbackFetchedAt: kpisSnapshot.updatedAt,
      sourceName: "Feriados Legales de Chile 2027 (vía Boostr)",
      sourceUrl: "https://api.boostr.cl/holidays/2027.json",
      ttlSeconds: 86400,
      parseAndValidate: (raw) => {
        if (!Array.isArray(raw?.data) || raw.data.length === 0) return null;
        return raw.data
          .filter((h) => h.date && h.title)
          .map((h) => ({
            date: String(h.date),
            title: String(h.title),
            type: String(h.type || "Civil"),
            inalienable: Boolean(h.inalienable),
            extra: String(h.extra || h.type || "Civil"),
          }));
      },
    }),
  ]);

  const next = pickNextHoliday(holidaysEnv.data);

  return {
    economia,
    ultimoSismo,
    proximoFeriado: {
      data: {
        date: next.date,
        title: next.title,
        type: next.type,
        inalienable: next.inalienable,
        extra: next.extra,
        totalFeriados2027: holidaysEnv.data.length,
        sourceName: "Feriados Legales de Chile 2027 (vía Boostr)",
        sourceUrl: "https://api.boostr.cl/holidays/2027.json",
      },
      meta: holidaysEnv.meta,
    },
    feriados2027: holidaysEnv.data,
  };
}
