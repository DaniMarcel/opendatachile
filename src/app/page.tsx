import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { ComunaDirectory, type ComunaDirectoryItem } from "@/components/ComunaDirectory";
import { JsonLd } from "@/components/JsonLd";
import { SourceBadge } from "@/components/SourceBadge";
import { getSisterPortals } from "@/lib/config/site";
import { getOfficialDatasets } from "@/lib/data/datasets";
import { getLiveKpis } from "@/lib/data/kpis";
import {
  getAllUrgencias,
  getDeisFreshnessMeta,
  getDeisSummary,
  getSaludStatsByComuna,
  getSaludStatsByRegion,
} from "@/lib/data/salud";
import { getAllComunas, getAllRegiones, getTerritorioMeta } from "@/lib/data/territorio";
import { formatClp, formatDateLong, formatDateShort, formatNumber } from "@/lib/format";
import { dataCatalogJsonLd, faqPageJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import styles from "./page.module.css";

export const revalidate = 3600;

export const metadata = buildPageMetadata({
  title: "OpenDataChile — Portal Maestro de Datos Abiertos de Chile",
  description:
    "Consulta datos abiertos oficiales de Chile: 16 regiones, 346 comunas (CUT), 5.449 centros de salud y 784 servicios de urgencia MINSAL DEIS, indicadores en vivo y catálogo datos.gob.cl.",
  path: "/",
  keywords: [
    "datos abiertos chile",
    "comunas de chile",
    "urgencias sapu sar chile",
    "minsal deis establecimientos",
    "datos gob cl",
    "regiones de chile",
  ],
});

export default async function HomePage() {
  const [kpis, datasetsEnv, deisMeta] = await Promise.all([
    getLiveKpis(),
    getOfficialDatasets(),
    getDeisFreshnessMeta(),
  ]);

  const territorioMeta = getTerritorioMeta();
  const regiones = getAllRegiones();
  const comunas = getAllComunas();
  const deisSummary = getDeisSummary();
  const sisterPortals = getSisterPortals();
  const featuredUrgencias = getAllUrgencias().slice(0, 10);

  const comunaItems: ComunaDirectoryItem[] = comunas.map((c) => {
    const stats = getSaludStatsByComuna(c.slug);
    return {
      code: c.code,
      slug: c.slug,
      nombre: c.nombre,
      provincia: c.provincia,
      regionSlug: c.regionSlug,
      regionCorto: c.regionCorto,
      poblacion: c.poblacion,
      centrosVigentes: stats.vigentes,
      urgencias: stats.urgencias,
    };
  });

  const regionOptions = regiones.map((r) => ({ slug: r.slug, corto: r.corto }));

  const homeFaqs = [
    {
      question: "¿Qué datos públicos de Chile reúne OpenDataChile?",
      answer: `OpenDataChile integra la espina territorial oficial de las ${territorioMeta.totalRegiones} regiones y ${territorioMeta.totalComunas} comunas de Chile (Código Único Territorial), el catastro diario MINSAL DEIS con ${formatNumber(deisSummary.totalVigentes)} establecimientos de salud vigentes y ${formatNumber(deisSummary.totalUrgencias)} servicios de urgencia (SAPU, SAR, SUR y Hospitales UEH), los indicadores nacionales en vivo y el índice de ${formatNumber(datasetsEnv.data.totalCatalogCount)} conjuntos de datos de datos.gob.cl.`,
    },
    {
      question: "¿Es OpenDataChile un sitio oficial del Gobierno de Chile?",
      answer:
        "No. OpenDataChile es un portal cívico independiente y de código abierto que organiza, valida y enlaza datos públicos abiertos publicados por instituciones oficiales como el MINSAL DEIS, el Banco Central de Chile, el Centro Sismológico Nacional, la CNE, el SII y datos.gob.cl.",
    },
    {
      question: "¿Cómo puedo encontrar los centros de urgencia SAPU, SAR o Hospitales en mi comuna?",
      answer:
        "Puedes buscar tu comuna directamente en el directorio territorial de 346 comunas o ingresar a la sección Urgencias 24h (/urgencias), donde se filtran todos los servicios de urgencia vigentes del MINSAL DEIS con dirección, teléfono y ubicación en mapa.",
    },
  ];

  return (
    <div className="container">
      <JsonLd data={dataCatalogJsonLd(datasetsEnv.data.datasets, datasetsEnv.data.totalCatalogCount)} />
      <JsonLd data={faqPageJsonLd(homeFaqs)} />

      {/* Answer-First Civic Hero */}
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroMeta}>
          <span>Portal Maestro · Espina Territorial y Datos Abiertos de Chile</span>
          <span className="mono">
            CUT 346 Comunas · MINSAL DEIS · datos.gob.cl
          </span>
        </div>

        <h1 id="hero-title">
          Datos Abiertos de Chile: 346 Comunas, Red de Urgencias MINSAL y Catálogo Público
        </h1>

        <p className="lead-capsule">
          Chile se divide oficialmente en{" "}
          <strong>{territorioMeta.totalRegiones} regiones y {territorioMeta.totalComunas} comunas</strong>.{" "}
          Según el catastro vigente del MINSAL DEIS, el país cuenta con{" "}
          <strong>{formatNumber(deisSummary.totalVigentes)} establecimientos de salud</strong>{" "}
          (incluyendo <strong>{formatNumber(deisSummary.totalUrgencias)} servicios de urgencia</strong>{" "}
          SAPU, SAR, SUR y Hospitales) y{" "}
          <strong>{formatNumber(datasetsEnv.data.totalCatalogCount)} datasets públicos</strong> en{" "}
          datos.gob.cl. Al {formatDateLong(kpis.economia.data.uf.fecha)}, la UF marca{" "}
          <span className="mono">{formatClp(kpis.economia.data.uf.valor, 2)}</span> y el Dólar
          Observado <span className="mono">{formatClp(kpis.economia.data.dolar.valor, 2)}</span>.
        </p>

        <div className={styles.heroActions}>
          <Link href="/comunas" className="btn btn-primary">
            Explorar 346 Comunas
          </Link>
          <Link href="/urgencias" className="btn btn-accent">
            Buscar Urgencias 24h (DEIS)
          </Link>
          <Link href="/datasets" className="btn btn-outline">
            Catálogo datos.gob.cl
          </Link>
          <Link href="/regiones" className="btn btn-outline">
            Ver 16 Regiones
          </Link>
        </div>
      </section>

      {/* Live Chile KPI Strip */}
      <section aria-label="Indicadores nacionales en vivo">
        <div className={styles.kpiGrid}>
          <article className={styles.kpiCard}>
            <span className={styles.kpiLabel}>UF Hoy (Banco Central)</span>
            <span className={styles.kpiValue}>
              {formatClp(kpis.economia.data.uf.valor, 2)}
            </span>
            <span className={styles.kpiSub}>
              UTM vigente: {formatClp(kpis.economia.data.utm.valor)} ·{" "}
              {formatDateShort(kpis.economia.data.uf.fecha)}
            </span>
          </article>

          <article className={styles.kpiCard}>
            <span className={styles.kpiLabel}>Dólar Observado</span>
            <span className={styles.kpiValue}>
              {formatClp(kpis.economia.data.dolar.valor, 2)}
            </span>
            <span className={styles.kpiSub}>
              Euro: {formatClp(kpis.economia.data.euro.valor, 2)} ·{" "}
              {formatDateShort(kpis.economia.data.dolar.fecha)}
            </span>
          </article>

          <article className={styles.kpiCard}>
            <span className={styles.kpiLabel}>Próximo Feriado 2027</span>
            <span className={styles.kpiValue}>
              {formatDateShort(kpis.proximoFeriado.data.date)}
            </span>
            <span className={styles.kpiSub}>
              {kpis.proximoFeriado.data.title}
              {kpis.proximoFeriado.data.inalienable ? " (Irrenunciable)" : ""}
            </span>
          </article>

          <article className={styles.kpiCard}>
            <span className={styles.kpiLabel}>Último Sismo (CSN)</span>
            <span className={`${styles.kpiValue} ${styles.kpiValueAccent}`}>
              M {kpis.ultimoSismo.data.magnitude.toFixed(1)}
            </span>
            <span className={styles.kpiSub}>
              {kpis.ultimoSismo.data.place} · Prof. {kpis.ultimoSismo.data.depth}
            </span>
          </article>

          <article className={styles.kpiCard}>
            <span className={styles.kpiLabel}>Salud & Urgencias DEIS</span>
            <span className={styles.kpiValue}>
              {formatNumber(deisSummary.totalUrgencias)}
            </span>
            <span className={styles.kpiSub}>
              Urgencias activas en {deisSummary.comunasConUrgencias} comunas ({formatNumber(deisSummary.totalVigentes)} centros)
            </span>
          </article>
        </div>

        <div className={styles.kpiSourceRow}>
          <SourceBadge meta={kpis.economia.meta} label="Economía" />
          <SourceBadge meta={deisMeta} label="Red DEIS" />
        </div>
      </section>

      <AdSlot placement="below-answer" />

      {/* Ecosistema de Portales Especializados */}
      <section className="section" aria-labelledby="portals-heading">
        <div className="section-header">
          <div>
            <span className="section-kicker">Ecosistema OpenDataChile</span>
            <h2 id="portals-heading">Portales Especializados de Datos Públicos</h2>
          </div>
          <Link href="/fuentes" className="btn btn-outline">
            Ver todas las fuentes oficiales →
          </Link>
        </div>

        <div className="grid-3">
          {sisterPortals.map((portal) => (
            <article key={portal.id} className={styles.portalCard}>
              <div>
                <p className={styles.portalTagline}>{portal.tagline}</p>
                <h3>{portal.name}</h3>
                <p className="muted small">{portal.description}</p>
                <p className={styles.portalMetrics}>{portal.keyMetrics}</p>
              </div>

              <div className={styles.portalFooter}>
                <a
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  Abrir portal ↗
                </a>
                <a
                  href={portal.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.repoLink}
                >
                  GitHub ↗
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Espina Territorial: 16 Regiones */}
      <section className="section" aria-labelledby="regiones-heading">
        <div className="section-header">
          <div>
            <span className="section-kicker">División Político-Administrativa (Norte a Sur)</span>
            <h2 id="regiones-heading">16 Regiones de Chile</h2>
          </div>
          <Link href="/regiones" className="btn btn-outline">
            Tabla comparativa regional →
          </Link>
        </div>

        <div className={styles.regionGrid}>
          {regiones.map((region) => {
            const stats = getSaludStatsByRegion(region.slug);
            return (
              <Link
                key={region.slug}
                href={`/region/${region.slug}`}
                className={styles.regionCard}
              >
                <span className={styles.regionTitle}>{region.corto}</span>
                <span className={styles.regionStats}>
                  {region.totalComunas} comunas · {stats.urgencias} urgencias
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Buscador Instantáneo de 346 Comunas */}
      <section className="section" aria-labelledby="comunas-heading">
        <div className="section-header">
          <div>
            <span className="section-kicker">Espina Territorial CUT</span>
            <h2 id="comunas-heading">Buscador de las 346 Comunas de Chile</h2>
          </div>
          <Link href="/comunas" className="btn btn-outline">
            Abrir directorio completo →
          </Link>
        </div>

        <ComunaDirectory
          comunas={comunaItems}
          regiones={regionOptions}
          initialLimit={20}
        />
      </section>

      <AdSlot placement="in-content" />

      {/* Urgencias 24h Destacadas */}
      <section className="section" aria-labelledby="urgencias-heading">
        <div className="section-header">
          <div>
            <span className="section-kicker">Red de Urgencia MINSAL DEIS</span>
            <h2 id="urgencias-heading">
              Servicios de Urgencia Vigentes ({formatNumber(deisSummary.totalUrgencias)} en Chile)
            </h2>
          </div>
          <Link href="/urgencias" className="btn btn-accent">
            Buscar en los {formatNumber(deisSummary.totalUrgencias)} centros →
          </Link>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Establecimiento</th>
                <th>Tipo de urgencia</th>
                <th>Comuna</th>
                <th>Región</th>
                <th>Dirección</th>
              </tr>
            </thead>
            <tbody>
              {featuredUrgencias.map((u) => (
                <tr key={`${u.id}-${u.comunaSlug}`}>
                  <td>
                    <strong>{u.nombre}</strong>
                  </td>
                  <td>
                    <span className="tag tag-urgent">{u.tipoUrgencia || u.tipo}</span>
                  </td>
                  <td>
                    <Link href={`/comuna/${u.comunaSlug}`}>{u.comunaNombre}</Link>
                  </td>
                  <td>{u.regionCorto}</td>
                  <td>{u.direccion || "Ver ficha comunal"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Catálogo Oficial datos.gob.cl */}
      <section className="section" aria-labelledby="datasets-heading">
        <div className="section-header">
          <div>
            <span className="section-kicker">Catálogo CKAN del Estado de Chile</span>
            <h2 id="datasets-heading">Últimos Datasets Actualizados en datos.gob.cl</h2>
          </div>
          <Link href="/datasets" className="btn btn-outline">
            Explorar catálogo ({formatNumber(datasetsEnv.data.totalCatalogCount)}) →
          </Link>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Conjunto de datos</th>
                <th>Organismo</th>
                <th>Formatos</th>
                <th className="num-col">Recursos</th>
                <th>Actualizado</th>
              </tr>
            </thead>
            <tbody>
              {datasetsEnv.data.datasets.slice(0, 8).map((d) => (
                <tr key={d.id}>
                  <td>
                    <a href={d.url} target="_blank" rel="noopener noreferrer">
                      <strong>{d.title} ↗</strong>
                    </a>
                  </td>
                  <td>{d.organization}</td>
                  <td>
                    {(d.formats.length ? d.formats : ["WEB"]).slice(0, 3).join(", ")}
                  </td>
                  <td className="num-col">{d.numResources}</td>
                  <td className="mono">{formatDateShort(d.metadataModified)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={styles.kpiSourceRow}>
          <SourceBadge meta={datasetsEnv.meta} label="Catálogo CKAN" />
        </div>
      </section>

      {/* Preguntas Frecuentes */}
      <section className="section" aria-labelledby="faq-heading">
        <span className="section-kicker">Información y Transparencia</span>
        <h2 id="faq-heading">Preguntas Frecuentes sobre OpenDataChile</h2>
        <div className="faq-list">
          {homeFaqs.map((faq) => (
            <details key={faq.question} className="faq-item">
              <summary>{faq.question}</summary>
              <p className="faq-answer">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <AdSlot placement="pre-footer" />
    </div>
  );
}
