import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EmergencyBanner } from "@/components/EmergencyBanner";
import { JsonLd } from "@/components/JsonLd";
import { SourceBadge } from "@/components/SourceBadge";
import { getPortalUrl } from "@/lib/config/site";
import {
  getDeisFreshnessMeta,
  getSaludStatsByComuna,
  getSaludStatsByRegion,
  getUrgenciasByRegion,
} from "@/lib/data/salud";
import {
  getAllRegiones,
  getComunasByRegion,
  getRegionBySlug,
} from "@/lib/data/territorio";
import { buildGoogleMapsUrl, formatNumber, sanitizePhoneHref } from "@/lib/format";
import { faqPageJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import styles from "../../page.module.css";

export const revalidate = 86400;

export function generateStaticParams() {
  return getAllRegiones().map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const region = getRegionBySlug(slug);
  if (!region) {
    return buildPageMetadata({
      title: "Región no encontrada",
      description: "La región solicitada no existe en el registro territorial de Chile.",
      path: `/region/${slug}`,
      noIndex: true,
    });
  }
  const stats = getSaludStatsByRegion(region.slug);
  return buildPageMetadata({
    title: `${region.nombre} — ${region.totalComunas} Comunas y ${stats.urgencias} Urgencias DEIS`,
    description: `Ficha cívica de ${region.nombre}: listado completo de sus ${region.totalComunas} comunas, capital ${region.capital}, ${formatNumber(stats.vigentes)} centros de salud y ${stats.urgencias} servicios de urgencia SAPU, SAR y Hospitales.`,
    path: `/region/${region.slug}`,
    keywords: [
      region.nombre.toLowerCase(),
      `comunas ${region.corto.toLowerCase()}`,
      `urgencias ${region.corto.toLowerCase()}`,
      `hospitales ${region.corto.toLowerCase()}`,
    ],
  });
}

export default async function RegionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const region = getRegionBySlug(slug);
  if (!region) notFound();

  const comunas = getComunasByRegion(region.slug);
  const stats = getSaludStatsByRegion(region.slug);
  const urgencias = getUrgenciasByRegion(region.slug);
  const deisMeta = await getDeisFreshnessMeta();

  const bencinaUrl = getPortalUrl("bencinahoy-chile");
  const alertaUrl = getPortalUrl("alertachile");
  const indicadoresUrl = getPortalUrl("indicadorchile");

  const faqs = [
    {
      question: `¿Cuántas comunas tiene la ${region.nombre}?`,
      answer: `La ${region.nombre} (código CUT ${region.code}, capital ${region.capital}) está conformada por ${region.totalComunas} comunas distribuidas en ${region.provincias.length} provincias (${region.provincias.join(", ")}), con una población estimada de ${formatNumber(region.poblacionTotal)} habitantes.`,
    },
    {
      question: `¿Cuántos servicios de urgencia SAPU, SAR y Hospitales hay en ${region.corto}?`,
      answer: `Según el catastro vigente del MINSAL DEIS, ${region.nombre} dispone de ${stats.urgencias} servicios de urgencia en ${stats.comunasConUrgencia} comunas: ${stats.ueh} urgencias hospitalarias (UEH), ${stats.sar} SAR, ${stats.sapu} SAPU y ${stats.sur} SUR, sobre un total de ${formatNumber(stats.vigentes)} establecimientos de salud activos.`,
    },
    {
      question: `¿Dónde consultar bencina y alertas ciudadanas para ${region.corto}?`,
      answer: `Desde cada ficha comunal de OpenDataChile puedes acceder directamente a precios de combustibles en BencinaHoy Chile y al monitoreo de sismos, clima y calidad del aire en AlertaChile.`,
    },
  ];

  return (
    <div className="container">
      <JsonLd data={faqPageJsonLd(faqs)} />

      <Breadcrumbs
        items={[
          { name: "Inicio", path: "/" },
          { name: "Regiones", path: "/regiones" },
          { name: region.corto, path: `/region/${region.slug}` },
        ]}
      />

      <span className="section-kicker">
        Región Código CUT {region.code} · {region.zona} · Capital: {region.capital}
      </span>
      <h1>{region.nombre}</h1>

      <p className="lead-capsule">
        La <strong>{region.nombre}</strong> agrupa <strong>{region.totalComunas} comunas</strong> en{" "}
        <strong>{region.provincias.length} provincias</strong> ({region.provincias.join(", ")}), con una
        población estimada de <strong>{formatNumber(region.poblacionTotal)} habitantes</strong>. Su red
        asistencial MINSAL DEIS registra{" "}
        <strong>{formatNumber(stats.vigentes)} establecimientos vigentes</strong> y{" "}
        <strong>{stats.urgencias} servicios de urgencia</strong> (UEH: {stats.ueh}, SAR: {stats.sar},
        SAPU: {stats.sapu}, SUR: {stats.sur}).
      </p>

      <EmergencyBanner />

      <div className={styles.statsStrip}>
        <div className={styles.statBox}>
          <span className={styles.statBoxLabel}>Comunas</span>
          <span className={styles.statBoxValue}>{region.totalComunas}</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statBoxLabel}>Población estimada</span>
          <span className={styles.statBoxValue}>{formatNumber(region.poblacionTotal)}</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statBoxLabel}>Centros de Salud DEIS</span>
          <span className={styles.statBoxValue}>{formatNumber(stats.vigentes)}</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statBoxLabel}>Servicios de Urgencia</span>
          <span className={styles.statBoxValue}>{stats.urgencias}</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statBoxLabel}>Hospitales / CESFAM</span>
          <span className={styles.statBoxValue}>
            {stats.hospitales} / {stats.cesfam}
          </span>
        </div>
      </div>

      <SourceBadge meta={deisMeta} label="Red Asistencial DEIS" />

      <AdSlot placement="below-answer" />

      {/* Tabla de todas las comunas de la región */}
      <section className="section" aria-labelledby="comunas-region">
        <h2 id="comunas-region">
          Comunas de la {region.nombre} ({comunas.length})
        </h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Comuna</th>
                <th>Provincia</th>
                <th className="num-col">Código CUT</th>
                <th className="num-col">Población est.</th>
                <th className="num-col">Centros DEIS</th>
                <th className="num-col">Urgencias</th>
                <th className="num-col">CESFAM</th>
              </tr>
            </thead>
            <tbody>
              {comunas.map((c) => {
                const cs = getSaludStatsByComuna(c.slug);
                return (
                  <tr key={c.slug}>
                    <td>
                      <Link href={`/comuna/${c.slug}`}>
                        <strong>{c.nombre}</strong>
                      </Link>
                    </td>
                    <td>{c.provincia}</td>
                    <td className="num-col">{c.code}</td>
                    <td className="num-col">{formatNumber(c.poblacion)}</td>
                    <td className="num-col">{cs.vigentes}</td>
                    <td className="num-col">
                      {cs.urgencias > 0 ? (
                        <span className="tag tag-urgent">{cs.urgencias}</span>
                      ) : (
                        <span className="muted">0</span>
                      )}
                    </td>
                    <td className="num-col">{cs.cesfam}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Servicios de urgencia destacados en la región */}
      {urgencias.length > 0 && (
        <section className="section" aria-labelledby="urgencias-region">
          <div className="section-header">
            <h2 id="urgencias-region">
              Servicios de Urgencia en {region.corto} ({urgencias.length})
            </h2>
            <Link href="/urgencias" className="btn btn-outline">
              Buscador nacional de urgencias →
            </Link>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Establecimiento</th>
                  <th>Tipo</th>
                  <th>Comuna</th>
                  <th>Dirección</th>
                  <th>Teléfono / Mapa</th>
                </tr>
              </thead>
              <tbody>
                {urgencias.slice(0, 25).map((u) => {
                  const tel = u.telefono ? sanitizePhoneHref(u.telefono) : "";
                  const mapUrl = buildGoogleMapsUrl(
                    u.lat,
                    u.lon,
                    `${u.nombre}, ${u.comunaNombre}, Chile`
                  );
                  return (
                    <tr key={`${u.id}-${u.comunaSlug}`}>
                      <td>
                        <strong>{u.nombre}</strong>
                      </td>
                      <td>
                        <span className="tag tag-urgent">
                          {u.tipoUrgencia || u.tipo}
                        </span>
                      </td>
                      <td>
                        <Link href={`/comuna/${u.comunaSlug}`}>{u.comunaNombre}</Link>
                      </td>
                      <td>{u.direccion || "Ver ficha comunal"}</td>
                      <td>
                        {tel ? (
                          <a href={tel} className="mono">
                            {u.telefono}
                          </a>
                        ) : (
                          <span className="muted small">Sin teléfono</span>
                        )}{" "}
                        ·{" "}
                        <a href={mapUrl} target="_blank" rel="noopener noreferrer">
                          Mapa ↗
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Enlaces a portales hermanos */}
      <section className="section" aria-labelledby="portales-region">
        <h2 id="portales-region">Más datos en vivo para {region.corto}</h2>
        <div className={styles.crossLinksGrid}>
          <article className={styles.crossCard}>
            <div>
              <h3>BencinaHoy Chile</h3>
              <p className="muted small">
                Precios de bencina 93, 95, 97, diésel y parafina CNE y Permiso de Circulación SII
                en {region.corto}.
              </p>
            </div>
            <a
              href={`${bencinaUrl}/region/${region.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              Ver combustibles en {region.corto} ↗
            </a>
          </article>

          <article className={styles.crossCard}>
            <div>
              <h3>AlertaChile</h3>
              <p className="muted small">
                Últimos sismos del CSN, calidad del aire y pronóstico meteorológico en{" "}
                {region.corto}.
              </p>
            </div>
            <a
              href={`${alertaUrl}/region/${region.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              Ver alertas en {region.corto} ↗
            </a>
          </article>

          <article className={styles.crossCard}>
            <div>
              <h3>IndicadorChile</h3>
              <p className="muted small">
                Valor oficial de la UF, UTM, Dólar y calculadoras de Boleta de Honorarios 16%
                (2027) y Sueldo Líquido.
              </p>
            </div>
            <a
              href={indicadoresUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
            >
              Ir a IndicadorChile ↗
            </a>
          </article>
        </div>
      </section>

      <section className="section" aria-labelledby="faq-region">
        <h2 id="faq-region">Preguntas Frecuentes sobre {region.corto}</h2>
        <div className="faq-list">
          {faqs.map((faq) => (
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
