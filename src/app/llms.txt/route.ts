import { getPortfolioPortals, getSiteUrl } from "@/lib/config/site";
import { getDeisSummary } from "@/lib/data/salud";
import { getTerritorioMeta } from "@/lib/data/territorio";

export const revalidate = 3600;

export function GET() {
  const baseUrl = getSiteUrl();
  const territorio = getTerritorioMeta();
  const deis = getDeisSummary();
  const portals = getPortfolioPortals();

  const lines = [
    "# OpenDataChile",
    "",
    "> Portal Maestro independiente de Datos Abiertos de Chile: espina territorial oficial CUT (16 regiones y 346 comunas), Red Nacional de Salud y Urgencias MINSAL DEIS y catálogo oficial datos.gob.cl.",
    "",
    "## Secciones Principales",
    `- [Inicio y KPIs Nacionales en Vivo](${baseUrl}/): UF, Dólar Observado, próximo feriado 2027, último sismo CSN y buscador de 346 comunas.`,
    `- [16 Regiones de Chile](${baseUrl}/regiones): Comparativa Norte a Sur de las ${territorio.totalRegiones} regiones con población estimada y cobertura asistencial.`,
    `- [346 Comunas de Chile](${baseUrl}/comunas): Directorio territorial oficial CUT con fichas individuales en ${baseUrl}/comuna/{slug}.`,
    `- [Urgencias 24h MINSAL DEIS](${baseUrl}/urgencias): ${deis.totalUrgencias} servicios de urgencia vigentes (UEH: ${deis.totalUeh}, SAR: ${deis.totalSar}, SAPU: ${deis.totalSapu}, SUR: ${deis.totalSur}) sobre ${deis.totalVigentes} centros activos.`,
    `- [Catálogo Oficial datos.gob.cl](${baseUrl}/datasets): Conjuntos de datos públicos del Estado de Chile (CKAN).`,
    `- [Fuentes Oficiales y Metodología](${baseUrl}/fuentes): Atribución, endpoints oficiales y cadencias de actualización.`,
    "",
    "## Endpoints Abiertos (JSON y GEO)",
    `- [Resumen Completo para LLMs](${baseUrl}/llms-full.txt): Cifras verificadas nacionales, regionales y fuentes con marcas temporales ISO-8601.`,
    `- [API JSON de 346 Comunas](${baseUrl}/api/v1/comunas): Filtros opcionales ?region={slug}&q={texto}&limit={n}.`,
    `- [API JSON de Urgencias DEIS](${baseUrl}/api/v1/urgencias): Filtros opcionales ?comuna={slug}&region={slug}&tipo={ueh|sar|sapu|sur}&q={texto}.`,
    `- [Sitemap XML](${baseUrl}/sitemap.xml): Índice completo de 16 regiones y 346 comunas.`,
    "",
    "## Ecosistema de Portales OpenDataChile",
    ...portals
      .filter((p) => p.role === "vertical")
      .map((p) => `- [${p.name}](${p.url}): ${p.tagline} (${p.keyMetrics}) — Código: ${p.githubUrl}`),
    "",
    "## Aviso Legal",
    "- Portal independiente de datos abiertos. No afiliado al Gobierno de Chile; fuentes oficiales citadas en cada página.",
    "- Emergencias médicas vitales en Chile: SAMU 131 · Orientación médica 24/7: Salud Responde 600 360 7777.",
  ];

  return new Response(`${lines.join("\n")}\n`, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
