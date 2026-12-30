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
  getCentrosByComuna,
  getDeisFreshnessMeta,
  getSaludStatsByComuna,
  getUrgenciasByComuna,
} from "@/lib/data/salud";
import {
  getComunaBySlug,
  getNearbyComunas,
  getTopComunaSlugs,
} from "@/lib/data/territorio";
import { buildGoogleMapsUrl, formatNumber, sanitizePhoneHref } from "@/lib/format";
import { comunaHealthItemListJsonLd, faqPageJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import styles from "../../page.module.css";

export const dynamicParams = true;
export const revalidate = 86400;

export function generateStaticParams() {
  return getTopComunaSlugs(60).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const comuna = getComunaBySlug(slug);
  if (!comuna) {
    return buildPageMetadata({
      title: "Comuna no encontrada",
      description: "La comuna solicitada no figura en el Código Único Territorial de Chile.",
      path: `/comuna/${slug}`,
      noIndex: true,
    });
  }

  const stats = getSaludStatsByComuna(comuna.slug);
  return buildPageMetadata({
    title: `${comuna.nombre} (${comuna.regionCorto}): Urgencias SAPU/SAR, CESFAM y Datos Abiertos`,
    description: `Ficha cívica de ${comuna.nombre} (CUT ${comuna.code}, ${comuna.regionNombre}): ${stats.urgencias} servicios de urgencia vigentes, ${stats.vigentes} centros de salud MINSAL DEIS (Hospitales, SAR, SAPU, CESFAM), teléfonos, direcciones y enlaces locales.`,
    path: `/comuna/${comuna.slug}`,
    keywords: [
      `urgencias ${comuna.nombre.toLowerCase()}`,
      `sapu ${comuna.nombre.toLowerCase()}`,
      `sar ${comuna.nombre.toLowerCase()}`,
      `cesfam ${comuna.nombre.toLowerCase()}`,
      `comuna ${comuna.nombre.toLowerCase()} chile`,
      `codigo cut ${comuna.nombre.toLowerCase()}`,
    ],
  });
}

export default async function ComunaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const comuna = getComunaBySlug(slug);
  if (!comuna) notFound();

  const stats = getSaludStatsByComuna(comuna.slug);
  const urgencias = getUrgenciasByComuna(comuna.slug);
  const centros = getCentrosByComuna(comuna.slug);
  const nonUrgentCentros = centros.filter((c) => !c.tieneUrgencia);
  const nearby = getNearbyComunas(comuna, 6);
  const deisMeta = await getDeisFreshnessMeta();

  // Si la comuna rural tiene 0 urgencias locales, mostramos comunas cercanas con urgencias
  const nearbyWithUrgencias = nearby.filter(
    (item) => getSaludStatsByComuna(item.comuna.slug).urgencias > 0
  );

  const bencinaUrl = getPortalUrl("bencinahoy-chile");
  const alertaUrl = getPortalUrl("alertachile");
  const indicadoresUrl = getPortalUrl("indicadorchile");

  const faqs = [
    {
      question: `¿Cuántos servicios de urgencia SAPU, SAR o Hospitales tiene ${comuna.nombre}?`,
      answer:
        stats.urgencias > 0
          ? `Según el catastro vigente del MINSAL DEIS, la comuna de ${comuna.nombre} (${comuna.regionCorto}) cuenta con ${stats.urgencias} servicios de urgencia activos (${stats.ueh} Hospitales UEH, ${stats.sar} SAR, ${stats.sapu} SAPU y ${stats.sur} SUR) sobre un total de ${stats.vigentes} establecimientos de salud vigentes.`
          : `Según el catastro vigente del MINSAL DEIS, ${comuna.nombre} registra ${stats.vigentes} establecimientos de salud vigentes sin servicio de urgencia permanente listado en la comuna. En caso de emergencia vital llama al SAMU 131 o acude a una comuna vecina con urgencia activa.`,
    },
    {
      question: `¿Cuál es el código CUT y provincia de la comuna de ${comuna.nombre}?`,
      answer: `La comuna de ${comuna.nombre} tiene el Código Único Territorial (CUT) ${comuna.code}, pertenece a la provincia de ${comuna.provincia} en la ${comuna.regionNombre}, con cabecera en las coordenadas ${comuna.lat}, ${comuna.lon} y una población estimada de ${formatNumber(comuna.poblacion)} habitantes.`,
    },
    {
      question: `¿Qué teléfonos de emergencia médica atienden en ${comuna.nombre}?`,
      answer: `En ${comuna.nombre} y todo Chile rige el número nacional de emergencias médicas SAMU 131 (atención prehospitalaria de urgencia vital) y Salud Responde 600 360 7777 del Ministerio de Salud para orientación clínica 24/7.`,
    },
    {
      question: `¿Dónde revisar bencina barata, sismos y calidad del aire en ${comuna.nombre}?`,
      answer: `Puedes consultar los precios de combustibles CNE para ${comuna.nombre} en BencinaHoy Chile y el monitor local de sismos, clima y calidad del aire en AlertaChile, ambos enlazados directamente desde esta ficha comunal.`,
    },
  ];

  return (
    <div className="container">
      <JsonLd data={faqPageJsonLd(faqs)} />
      {centros.length > 0 && (
        <JsonLd
          data={comunaHealthItemListJsonLd(
            comuna.nombre,
            comuna.regionNombre,
            centros,
            `/comuna/${comuna.slug}`
          )}
        />
      )}

      <Breadcrumbs
        items={[
          { name: "Inicio", path: "/" },
          { name: "Regiones", path: "/regiones" },
          { name: comuna.regionCorto, path: `/region/${comuna.regionSlug}` },
          { name: comuna.nombre, path: `/comuna/${comuna.slug}` },
        ]}
      />

      <span className="section-kicker">
        Ficha Comunal · CUT {comuna.code} · Provincia de {comuna.provincia} ·{" "}
        {comuna.regionCorto}
      </span>
      <h1>
        {comuna.nombre}: Urgencias SAPU/SAR, Red de Salud DEIS y Datos Abiertos
      </h1>

      <p className="lead-capsule">
        La comuna de <strong>{comuna.nombre}</strong> (código CUT{" "}
        <span className="mono">{comuna.code}</span>, provincia de {comuna.provincia},{" "}
        <strong>{comuna.regionNombre}</strong>) tiene una población estimada de{" "}
        <strong>{formatNumber(comuna.poblacion)} habitantes</strong>. El catastro vigente del
        MINSAL DEIS registra{" "}
        <strong>{formatNumber(stats.vigentes)} establecimientos de salud</strong> en la comuna, de
        los cuales <strong>{stats.urgencias}</strong> corresponden a servicios de urgencia
        (UEH/Hospitales: {stats.ueh}, SAR: {stats.sar}, SAPU: {stats.sapu}, SUR: {stats.sur}) y{" "}
        <strong>{stats.cesfam}</strong> son CESFAM.
      </p>

      <EmergencyBanner />

      <div className={styles.statsStrip}>
        <div className={styles.statBox}>
          <span className={styles.statBoxLabel}>Urgencias Vigentes</span>
          <span className={styles.statBoxValue}>{stats.urgencias}</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statBoxLabel}>Centros de Salud DEIS</span>
          <span className={styles.statBoxValue}>{stats.vigentes}</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statBoxLabel}>Hospitales / CESFAM</span>
          <span className={styles.statBoxValue}>
            {stats.hospitales} / {stats.cesfam}
          </span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statBoxLabel}>Población estimada</span>
          <span className={styles.statBoxValue}>{formatNumber(comuna.poblacion)}</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statBoxLabel}>Código CUT / Coordenadas</span>
          <span className={styles.statBoxValue}>{comuna.code}</span>
        </div>
      </div>

      <SourceBadge meta={deisMeta} label="MINSAL DEIS" />

      <AdSlot placement="below-answer" />

      {/* Servicios de Urgencia SAPU/SAR/Hospitales */}
      <section className="section" aria-labelledby="urgencias-comuna">
        <h2 id="urgencias-comuna">
          Servicios de Urgencia en {comuna.nombre} ({urgencias.length})
        </h2>

        {urgencias.length > 0 ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Establecimiento de urgencia</th>
                  <th>Tipo de urgencia</th>
                  <th>Dirección</th>
                  <th>Teléfono</th>
                  <th>Ubicación</th>
                </tr>
              </thead>
              <tbody>
                {urgencias.map((u) => {
                  const telHref = u.telefono ? sanitizePhoneHref(u.telefono) : "";
                  const mapUrl = buildGoogleMapsUrl(
                    u.lat,
                    u.lon,
                    `${u.nombre}, ${comuna.nombre}, Chile`
                  );
                  return (
                    <tr key={u.id}>
                      <td>
                        <strong>{u.nombre}</strong>
                        <div className="muted small">
                          {u.tipo} · {u.sistema || "Red pública"}
                          {u.complejidad ? ` · ${u.complejidad}` : ""}
                        </div>
                      </td>
                      <td>
                        <span className="tag tag-urgent">
                          {u.tipoUrgencia || "Urgencia Vigente"}
                        </span>
                        {u.clasificacionSapu && (
                          <div className="muted small">{u.clasificacionSapu}</div>
                        )}
                      </td>
                      <td>{u.direccion || "Dirección no informada en DEIS"}</td>
                      <td className="mono">
                        {telHref ? (
                          <a href={telHref}>{u.telefono}</a>
                        ) : (
                          <span className="muted">No informado</span>
                        )}
                      </td>
                      <td>
                        <a href={mapUrl} target="_blank" rel="noopener noreferrer">
                          Google Maps ↗
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card">
            <p>
              El catastro oficial MINSAL DEIS no registra un servicio de urgencia permanente dentro
              de la comuna de <strong>{comuna.nombre}</strong>. En caso de emergencia vital llama
              al <strong>SAMU 131</strong> o consulta los centros de urgencia en las comunas vecinas
              más cercanas:
            </p>
            {nearbyWithUrgencias.length > 0 && (
              <div className={styles.nearbyGrid}>
                {nearbyWithUrgencias.map(({ comuna: nb, distanceKm }) => {
                  const nbStats = getSaludStatsByComuna(nb.slug);
                  return (
                    <Link
                      key={nb.slug}
                      href={`/comuna/${nb.slug}`}
                      className={styles.regionCard}
                    >
                      <span className={styles.regionTitle}>{nb.nombre}</span>
                      <span className={styles.regionStats}>
                        {nbStats.urgencias} urgencias · ~{distanceKm} km
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Otros centros de salud: CESFAM, Hospitales, CECOSF, Postas */}
      <section className="section" aria-labelledby="red-salud-comuna">
        <h2 id="red-salud-comuna">
          CESFAM, Hospitales y Red de Atención Primaria en {comuna.nombre}
        </h2>

        {nonUrgentCentros.length > 0 ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Establecimiento</th>
                  <th>Tipo / Sistema</th>
                  <th>Dirección</th>
                  <th>Teléfono</th>
                  <th>Mapa</th>
                </tr>
              </thead>
              <tbody>
                {nonUrgentCentros.map((c) => {
                  const telHref = c.telefono ? sanitizePhoneHref(c.telefono) : "";
                  const mapUrl = buildGoogleMapsUrl(
                    c.lat,
                    c.lon,
                    `${c.nombre}, ${comuna.nombre}, Chile`
                  );
                  return (
                    <tr key={c.id}>
                      <td>
                        <strong>{c.nombre}</strong>
                      </td>
                      <td>
                        <span className="tag">{c.tipo}</span>
                        <div className="muted small">{c.sistema || "Sistema de Salud"}</div>
                      </td>
                      <td>{c.direccion || "No informada en DEIS"}</td>
                      <td className="mono">
                        {telHref ? (
                          <a href={telHref}>{c.telefono}</a>
                        ) : (
                          <span className="muted">—</span>
                        )}
                      </td>
                      <td>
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
        ) : (
          <p className="muted">
            No se registran establecimientos adicionales fuera de los listados arriba en el
            catastro vigente del MINSAL DEIS para {comuna.nombre}.
          </p>
        )}
      </section>

      <AdSlot placement="in-content" />

      {/* Cross-links directos a portales hermanos para esta misma comuna */}
      <section className="section" aria-labelledby="ecosistema-comuna">
        <span className="section-kicker">Ecosistema OpenDataChile</span>
        <h2 id="ecosistema-comuna">Otros Datos en Vivo para {comuna.nombre}</h2>
        <div className={styles.crossLinksGrid}>
          <article className={styles.crossCard}>
            <div>
              <h3>Bencina más barata en {comuna.nombre}</h3>
              <p className="muted small">
                Compara precios actualizados de bencina 93, 95, 97, diésel y parafina en
                estaciones de servicio de {comuna.nombre} (CNE Bencina en Línea).
              </p>
            </div>
            <a
              href={`${bencinaUrl}/comuna/${comuna.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              Ver bencina en {comuna.nombre} ↗
            </a>
          </article>

          <article className={styles.crossCard}>
            <div>
              <h3>Sismos, Clima y Aire en {comuna.nombre}</h3>
              <p className="muted small">
                Revisa sismos cercanos (CSN/USGS), calidad del aire (MP2.5 / MP10) y feriados 2027
                para {comuna.nombre} en AlertaChile.
              </p>
            </div>
            <a
              href={`${alertaUrl}/comuna/${comuna.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              Ver alertas en {comuna.nombre} ↗
            </a>
          </article>

          <article className={styles.crossCard}>
            <div>
              <h3>UF Hoy y Calculadoras 2027</h3>
              <p className="muted small">
                Valor oficial de la UF, UTM, Dólar Observado y calculadoras de Boleta de
                Honorarios (16%) y Sueldo Líquido en IndicadorChile.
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

      {/* Comunas cercanas */}
      <section className="section" aria-labelledby="comunas-cercanas">
        <div className="section-header">
          <h2 id="comunas-cercanas">Comunas cercanas a {comuna.nombre}</h2>
          <Link href={`/region/${comuna.regionSlug}`} className="btn btn-outline">
            Todas las comunas de {comuna.regionCorto} →
          </Link>
        </div>
        <div className={styles.nearbyGrid}>
          {nearby.map(({ comuna: nb, distanceKm }) => {
            const nbStats = getSaludStatsByComuna(nb.slug);
            return (
              <Link
                key={nb.slug}
                href={`/comuna/${nb.slug}`}
                className={styles.regionCard}
              >
                <span className={styles.regionTitle}>{nb.nombre}</span>
                <span className="muted small">{nb.regionCorto}</span>
                <span className={styles.regionStats}>
                  {nbStats.urgencias} urgencias · ~{distanceKm} km
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Preguntas frecuentes dinámicas */}
      <section className="section" aria-labelledby="faq-comuna">
        <h2 id="faq-comuna">Preguntas Frecuentes sobre {comuna.nombre}</h2>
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
