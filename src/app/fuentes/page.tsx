import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SourceBadge } from "@/components/SourceBadge";
import { getOfficialDatasets } from "@/lib/data/datasets";
import { getLiveKpis } from "@/lib/data/kpis";
import { getDeisCsvUrl, getDeisFreshnessMeta, getDeisSummary } from "@/lib/data/salud";
import { getTerritorioMeta } from "@/lib/data/territorio";
import { formatDateShort, formatNumber } from "@/lib/format";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const revalidate = 3600;

export const metadata = buildPageMetadata({
  title: "Fuentes Oficiales y APIs Públicas de Chile — OpenDataChile",
  description:
    "Registro transparente de todas las fuentes oficiales, APIs públicas y frecuencias de actualización utilizadas por OpenDataChile y sus portales hermanos.",
  path: "/fuentes",
  keywords: [
    "apis publicas chile",
    "fuentes datos abiertos chile",
    "minsal deis csv",
    "mindicador banco central",
    "datos gob cl api",
  ],
});

export default async function FuentesPage() {
  const [kpis, datasetsEnv, deisMeta] = await Promise.all([
    getLiveKpis(),
    getOfficialDatasets(),
    getDeisFreshnessMeta(),
  ]);
  const territorioMeta = getTerritorioMeta();
  const deisSummary = getDeisSummary();
  const deisCsvUrl = getDeisCsvUrl();

  const sources = [
    {
      name: "MINSAL DEIS — Establecimientos de Salud Vigentes",
      org: "Ministerio de Salud de Chile (DEIS)",
      url: "https://datos.gob.cl/dataset/establecimientos-de-salud-vigentes",
      endpoint: deisCsvUrl,
      cadence: "Diaria (ISR 24h + snapshot verificado)",
      coverage: `${formatNumber(deisSummary.totalVigentes)} centros vigentes y ${formatNumber(deisSummary.totalUrgencias)} servicios de urgencia en ${deisSummary.comunasConCentros} comunas`,
    },
    {
      name: "Catálogo Oficial de Datos Abiertos (CKAN)",
      org: "Gobierno Digital / Estado de Chile",
      url: "https://datos.gob.cl/dataset",
      endpoint: "https://datos.gob.cl/api/3/action/package_search?rows=30&sort=metadata_modified%20desc",
      cadence: "Cada 1 hora (ISR 3600s)",
      coverage: `${formatNumber(datasetsEnv.data.totalCatalogCount)} conjuntos de datos públicos indexados`,
    },
    {
      name: "División Político-Administrativa CUT (16 Regiones y 346 Comunas)",
      org: "SUBDERE / BCN (vía chile-hub CC-BY)",
      url: territorioMeta.sourceUrl,
      endpoint: territorioMeta.sourceUrl,
      cadence: "Estable / revisión periódica",
      coverage: `${territorioMeta.totalRegiones} regiones y ${territorioMeta.totalComunas} comunas con código CUT y coordenadas`,
    },
    {
      name: "Indicadores Económicos Diarios (UF, UTM, Dólar, Euro)",
      org: "Banco Central de Chile (vía mindicador.cl y Boostr)",
      url: "https://mindicador.cl/api",
      endpoint: "https://mindicador.cl/api",
      cadence: "Cada 1 hora (ISR 3600s)",
      coverage: "Series diarias y vigentes de UF, Dólar Observado, UTM, Euro e IPC",
    },
    {
      name: "Sismos Recientes y Feriados Legales 2027",
      org: "Centro Sismológico Nacional / Leyes de Feriados (vía Boostr)",
      url: "https://api.boostr.cl/earthquakes/recent.json",
      endpoint: "https://api.boostr.cl/holidays/2027.json",
      cadence: "Sismos: 10 min (600s) · Feriados: 24h",
      coverage: "Últimos 15 sismos CSN y calendario completo de feriados legales 2027",
    },
    {
      name: "Combustibles CNE y Tasación Fiscal SII (Portal hermano BencinaHoy Chile)",
      org: "Comisión Nacional de Energía (CNE) y Servicio de Impuestos Internos (SII)",
      url: "https://api.bencinaenlinea.cl/api/busqueda_estacion_filtro",
      endpoint: "https://www.sii.cl/servicios_online/tasacion_fiscal_vehiculos/liv2026.xlsx",
      cadence: "Combustibles: 30 min · SII: anual",
      coverage: "1.821 estaciones de servicio en 314 comunas y 81.709 tasaciones vehiculares",
    },
  ];

  return (
    <div className="container">
      <Breadcrumbs
        items={[
          { name: "Inicio", path: "/" },
          { name: "Fuentes Oficiales", path: "/fuentes" },
        ]}
      />

      <span className="section-kicker">Trazabilidad y Datos Abiertos</span>
      <h1>Fuentes Oficiales y Metodología</h1>

      <p className="lead-capsule">
        Toda cifra publicada en <strong>OpenDataChile</strong> proviene de APIs y archivos
        abiertos sin autenticación de organismos públicos de Chile o espejos abiertos verificados.
        Ante caídas temporales o latencia de un servidor estatal, el sistema activa un respaldo
        verificado (<em>snapshot</em>) indicando de forma transparente la fecha real de cada dato.
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.5rem" }}>
        <SourceBadge meta={deisMeta} label="MINSAL DEIS" />
        <SourceBadge meta={kpis.economia.meta} label="Economía" />
        <SourceBadge meta={datasetsEnv.meta} label="datos.gob.cl" />
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Fuente de datos</th>
              <th>Institución</th>
              <th>Cobertura verificada</th>
              <th>Cadencia</th>
            </tr>
          </thead>
          <tbody>
            {sources.map((s) => (
              <tr key={s.name}>
                <td>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    <strong>{s.name} ↗</strong>
                  </a>
                </td>
                <td>{s.org}</td>
                <td>{s.coverage}</td>
                <td className="mono small">{s.cadence}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="section prose">
        <h2>Endpoints abiertos de OpenDataChile (JSON y GEO)</h2>
        <p>
          Investigadores, periodistas y asistentes de inteligencia artificial pueden consumir
          directamente nuestros resúmenes normalizados con cabeceras CORS abiertas:
        </p>
        <ul>
          <li>
            <code>/api/v1/comunas</code> — Listado normalizado de las 346 comunas con estadísticas
            MINSAL DEIS (filtros <code>?region=</code>, <code>?q=</code>, <code>?limit=</code>).
          </li>
          <li>
            <code>/api/v1/urgencias</code> — Directorio JSON de los 784 servicios de urgencia
            vigentes (filtros <code>?comuna=</code>, <code>?region=</code>, <code>?tipo=</code>,{" "}
            <code>?q=</code>).
          </li>
          <li>
            <code>/llms.txt</code> y <code>/llms-full.txt</code> — Índice y resumen factual
            estructurado en Markdown (último corte territorial:{" "}
            {formatDateShort(territorioMeta.updatedAt)}).
          </li>
        </ul>
      </section>
    </div>
  );
}
