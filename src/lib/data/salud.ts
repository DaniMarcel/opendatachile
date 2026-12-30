import { fetchWithFallback } from "./fetcher";
import deisRaw from "./snapshots/deis-salud.json";
import type {
  DataMeta,
  DeisSnapshot,
  DeisSummary,
  HealthFacility,
  SaludComunaStats,
  SaludRegionStats,
  UrgenciaFacility,
} from "./types";

const deis = deisRaw as DeisSnapshot;

const EMPTY_COMUNA_STATS: SaludComunaStats = {
  vigentes: 0,
  urgencias: 0,
  sapu: 0,
  sar: 0,
  sur: 0,
  ueh: 0,
  hospitales: 0,
  cesfam: 0,
  cecosf: 0,
  postas: 0,
  clinicas: 0,
};

const EMPTY_REGION_STATS: SaludRegionStats = {
  vigentes: 0,
  urgencias: 0,
  sapu: 0,
  sar: 0,
  sur: 0,
  ueh: 0,
  hospitales: 0,
  cesfam: 0,
  comunasConUrgencia: 0,
};

interface CkanPackageShow {
  success?: boolean;
  result?: {
    metadata_modified?: string;
    resources?: Array<{
      format?: string;
      url?: string;
      last_modified?: string;
    }>;
  };
}

export function getDeisSummary(): DeisSummary {
  return deis.summary;
}

export function getDeisSnapshotMeta(): DataMeta {
  return {
    sourceName: deis.sourceName,
    sourceUrl: deis.sourceUrl,
    fetchedAt: deis.deisLastModified || deis.updatedAt,
    isFallback: true,
    ttlSeconds: 86400,
  };
}

/**
 * Consulta liviana al endpoint CKAN oficial de MINSAL DEIS (130ms, revalidate 24h)
 * para confirmar la última fecha oficial publicada en datos.gob.cl, manteniendo
 * el dataset estructurado de 5.449 centros / 784 urgencias desde el snapshot verificado.
 */
export async function getDeisFreshnessMeta(): Promise<DataMeta> {
  const result = await fetchWithFallback<CkanPackageShow, { modified: string; csvUrl: string }>({
    url: "https://datos.gob.cl/api/3/action/package_show?id=establecimientos-de-salud-vigentes",
    fallback: {
      modified: deis.deisLastModified || deis.updatedAt,
      csvUrl: deis.csvUrl,
    },
    fallbackFetchedAt: deis.deisLastModified || deis.updatedAt,
    sourceName: deis.sourceName,
    sourceUrl: deis.sourceUrl,
    ttlSeconds: 86400,
    parseAndValidate: (raw) => {
      if (!raw?.success || !raw.result?.resources?.length) return null;
      const csv = raw.result.resources.find(
        (r) => String(r.format || "").toLowerCase() === "csv"
      );
      if (!csv?.url) return null;
      return {
        modified: csv.last_modified || raw.result.metadata_modified || deis.deisLastModified,
        csvUrl: csv.url,
      };
    },
  });

  return {
    ...result.meta,
    fetchedAt: result.data.modified || result.meta.fetchedAt,
  };
}

export function getSaludStatsByRegion(regionSlug: string): SaludRegionStats {
  return deis.statsPorRegion[regionSlug] || EMPTY_REGION_STATS;
}

export function getSaludStatsByComuna(comunaSlug: string): SaludComunaStats {
  return deis.statsPorComuna[comunaSlug] || EMPTY_COMUNA_STATS;
}

export function getAllUrgencias(): UrgenciaFacility[] {
  return deis.urgencias;
}

export function getUrgenciasByRegion(regionSlug: string): UrgenciaFacility[] {
  return deis.urgencias.filter((u) => u.regionSlug === regionSlug);
}

export function getUrgenciasByComuna(comunaSlug: string): UrgenciaFacility[] {
  return deis.urgencias.filter((u) => u.comunaSlug === comunaSlug);
}

export function getCentrosByComuna(comunaSlug: string): HealthFacility[] {
  return deis.centrosPorComuna[comunaSlug] || [];
}

export function getDeisCsvUrl(): string {
  return deis.csvUrl;
}
