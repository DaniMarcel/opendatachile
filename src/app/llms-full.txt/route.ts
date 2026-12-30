import { getPortfolioPortals, getSiteUrl } from "@/lib/config/site";
import { getOfficialDatasets } from "@/lib/data/datasets";
import { getLiveKpis } from "@/lib/data/kpis";
import {
  getDeisFreshnessMeta,
  getDeisSummary,
  getSaludStatsByRegion,
} from "@/lib/data/salud";
import { getAllRegiones, getTerritorioMeta } from "@/lib/data/territorio";

export const revalidate = 3600;

export async function GET() {
  const baseUrl = getSiteUrl();
  const [kpis, datasetsEnv, deisMeta] = await Promise.all([
    getLiveKpis(),
    getOfficialDatasets(),
    getDeisFreshnessMeta(),
  ]);

  const territorio = getTerritorioMeta();
  const regiones = getAllRegiones();
  const deis = getDeisSummary();
  const portals = getPortfolioPortals();

  const regionLines = regiones.map((r) => {
    const s = getSaludStatsByRegion(r.slug);
    return `| ${r.code} | ${r.nombre} | ${r.capital} | ${r.totalComunas} | ${r.poblacionTotal} | ${s.vigentes} | ${s.urgencias} | ${baseUrl}/region/${r.slug} |`;
  });

  const datasetLines = datasetsEnv.data.datasets
    .slice(0, 10)
    .map(
      (d) =>
        `- **${d.title}** (${d.organization}, ${d.formats.join("/") || "WEB"}, actualizado ${d.metadataModified}): ${d.url}`
    );

  const body = [
    "# OpenDataChile — Resumen Factual Completo (llms-full.txt)",
    "",
    `- URL canónica: ${baseUrl}`,
    `- Generado: ${new Date().toISOString()}`,
    "- Naturaleza: Portal cívico independiente de datos abiertos de Chile (no afiliado al Gobierno de Chile).",
    "",
    "## 1. Indicadores Nacionales Vigentes",
    `- Unidad de Fomento (UF): $${kpis.economia.data.uf.valor} CLP (fecha: ${kpis.economia.data.uf.fecha})`,
    `- Dólar Observado: $${kpis.economia.data.dolar.valor} CLP (fecha: ${kpis.economia.data.dolar.fecha})`,
    `- UTM vigente: $${kpis.economia.data.utm.valor} CLP (fecha: ${kpis.economia.data.utm.fecha})`,
    `- Euro: $${kpis.economia.data.euro.valor} CLP`,
    `- Fuente Economía: ${kpis.economia.meta.sourceName} (${kpis.economia.meta.sourceUrl}) · Estado: ${kpis.economia.meta.isFallback ? "Respaldo verificado" : "En vivo"}`,
    `- Último Sismo CSN: Magnitud ${kpis.ultimoSismo.data.magnitude} — ${kpis.ultimoSismo.data.place} (${kpis.ultimoSismo.data.date} ${kpis.ultimoSismo.data.hour}, profundidad ${kpis.ultimoSismo.data.depth})`,
    `- Próximo Feriado 2027: ${kpis.proximoFeriado.data.title} (${kpis.proximoFeriado.data.date}, ${kpis.proximoFeriado.data.extra})`,
    "",
    "## 2. Red Nacional de Salud y Urgencias (MINSAL DEIS)",
    `- Establecimientos de salud vigentes: ${deis.totalVigentes}`,
    `- Servicios de urgencia activos: ${deis.totalUrgencias} en ${deis.comunasConUrgencias} comunas`,
    `- Desglose urgencias: UEH Hospitales=${deis.totalUeh}, SAR=${deis.totalSar}, SAPU=${deis.totalSapu}, SUR=${deis.totalSur}`,
    `- Hospitales totales=${deis.totalHospitales}, CESFAM=${deis.totalCesfam}`,
    `- Fuente oficial: ${deisMeta.sourceName} (${deisMeta.sourceUrl}) · Fecha corte: ${deisMeta.fetchedAt}`,
    "- Teléfonos de emergencia en Chile: SAMU 131 · Salud Responde 600 360 7777.",
    "",
    `## 3. Territorio de Chile (${territorio.totalRegiones} Regiones y ${territorio.totalComunas} Comunas CUT)`,
    "| CUT | Región | Capital | Comunas | Población Est. | Centros DEIS | Urgencias | URL |",
    "|---|---|---|---:|---:|---:|---:|---|",
    ...regionLines,
    "",
    `## 4. Catálogo Oficial datos.gob.cl (${datasetsEnv.data.totalCatalogCount} datasets públicos)`,
    ...datasetLines,
    "",
    "## 5. Ecosistema de Portales Hermanos",
    ...portals.map(
      (p) => `- **${p.name}** (${p.role}): ${p.tagline} — Web: ${p.url} — Repo: ${p.githubUrl}`
    ),
    "",
    "## 6. Endpoints JSON Públicos",
    `- ${baseUrl}/api/v1/comunas`,
    `- ${baseUrl}/api/v1/urgencias`,
  ].join("\n");

  return new Response(`${body}\n`, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
