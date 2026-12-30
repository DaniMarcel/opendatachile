import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EmergencyBanner } from "@/components/EmergencyBanner";
import { JsonLd } from "@/components/JsonLd";
import { SourceBadge } from "@/components/SourceBadge";
import { UrgenciasExplorer } from "@/components/UrgenciasExplorer";
import {
  getAllUrgencias,
  getDeisFreshnessMeta,
  getDeisSummary,
  getSaludStatsByRegion,
} from "@/lib/data/salud";
import { getAllRegiones } from "@/lib/data/territorio";
import { formatNumber } from "@/lib/format";
import { faqPageJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import styles from "../page.module.css";

export const revalidate = 86400;

export const metadata = buildPageMetadata({
  title: "Urgencias 24h en Chile (SAPU, SAR, SUR y Hospitales) — Directorio MINSAL DEIS",
  description:
    "Buscador nacional de los 784 servicios de urgencia vigentes en Chile según el MINSAL DEIS: Hospitales UEH, SAR, SAPU y SUR con dirección, teléfono y ubicación en Google Maps.",
  path: "/urgencias",
  keywords: [
    "urgencias 24 horas chile",
    "sapu cerca de mi",
    "sar chile",
    "hospitales de urgencia chile",
    "minsal deis urgencias",
    "samu 131",
  ],
});

export default async function UrgenciasPage() {
  const [deisMeta] = await Promise.all([getDeisFreshnessMeta()]);
  const summary = getDeisSummary();
  const urgencias = getAllUrgencias();
  const regiones = getAllRegiones();
  const regionOptions = regiones.map((r) => ({ slug: r.slug, corto: r.corto }));

  const faqs = [
    {
      question: "¿Cuál es la diferencia entre SAPU, SAR, SUR y Urgencia Hospitalaria (UEH)?",
      answer:
        "Los SAPU (Servicio de Atención Primaria de Urgencia) atienden urgencias de baja complejidad en horario vespertino/fines de semana; los SAR (Servicio de Atención Primaria de Urgencia de Alta Resolutividad) disponen de mayor capacidad diagnóstica (rayos X y laboratorio básico) y suelen operar 24 horas o en horario extendido; los SUR operan en zonas rurales; y las UEH (Unidades de Emergencia Hospitalaria) atienden urgencias de mediana y alta complejidad y riesgo vital.",
    },
    {
      question: "¿Cuándo debo llamar al SAMU 131 o a Salud Responde 600 360 7777?",
      answer:
        "Llama de inmediato al SAMU 131 ante cualquier emergencia de riesgo vital (dolor torácico, dificultad respiratoria grave, pérdida de conciencia, traumatismos mayores). Para orientación médica general, dudas sobre síntomas o derivación en la red pública 24/7, llama a Salud Responde 600 360 7777.",
    },
    {
      question: "¿De dónde provienen los datos de establecimientos de urgencia?",
      answer:
        "Todos los establecimientos provienen directamente del dataset oficial Establecimientos de Salud Vigentes publicado diariamente por el Departamento de Estadísticas e Información de Salud (DEIS) del Ministerio de Salud de Chile en datos.gob.cl.",
    },
  ];

  return (
    <div className="container">
      <JsonLd data={faqPageJsonLd(faqs)} />

      <Breadcrumbs
        items={[
          { name: "Inicio", path: "/" },
          { name: "Urgencias 24h (MINSAL DEIS)", path: "/urgencias" },
        ]}
      />

      <span className="section-kicker">Red Nacional de Urgencia · MINSAL DEIS</span>
      <h1>Servicios de Urgencia en Chile: Hospitales, SAR, SAPU y SUR</h1>

      <p className="lead-capsule">
        El catastro oficial del MINSAL DEIS registra{" "}
        <strong>{formatNumber(summary.totalUrgencias)} servicios de urgencia vigentes</strong> en{" "}
        <strong>{summary.comunasConUrgencias} comunas de Chile</strong>: {summary.totalUeh}{" "}
        urgencias hospitalarias (UEH), {summary.totalSar} SAR de alta resolutividad,{" "}
        {summary.totalSapu} SAPU y {summary.totalSur} Servicios de Urgencia Rural (SUR). Este
        directorio es estrictamente informativo y no entrega diagnóstico ni recomendación médica.
      </p>

      <EmergencyBanner />

      <div className={styles.statsStrip}>
        <div className={styles.statBox}>
          <span className={styles.statBoxLabel}>Total Urgencias</span>
          <span className={styles.statBoxValue}>{formatNumber(summary.totalUrgencias)}</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statBoxLabel}>Hospitales (UEH)</span>
          <span className={styles.statBoxValue}>{formatNumber(summary.totalUeh)}</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statBoxLabel}>SAR</span>
          <span className={styles.statBoxValue}>{formatNumber(summary.totalSar)}</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statBoxLabel}>SAPU</span>
          <span className={styles.statBoxValue}>{formatNumber(summary.totalSapu)}</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statBoxLabel}>SUR Rural</span>
          <span className={styles.statBoxValue}>{formatNumber(summary.totalSur)}</span>
        </div>
      </div>

      <SourceBadge meta={deisMeta} label="MINSAL DEIS" />

      <AdSlot placement="below-answer" />

      <section className="section" aria-labelledby="buscador-urgencias">
        <h2 id="buscador-urgencias">Buscador Nacional de Servicios de Urgencia</h2>
        <UrgenciasExplorer urgencias={urgencias} regiones={regionOptions} />
      </section>

      <section className="section" aria-labelledby="resumen-regional-urg">
        <h2 id="resumen-regional-urg">Distribución Regional de Urgencias</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Región</th>
                <th className="num-col">Total Urgencias</th>
                <th className="num-col">UEH (Hospitales)</th>
                <th className="num-col">SAR</th>
                <th className="num-col">SAPU</th>
                <th className="num-col">SUR</th>
                <th className="num-col">Comunas cubiertas</th>
              </tr>
            </thead>
            <tbody>
              {regiones.map((r) => {
                const rs = getSaludStatsByRegion(r.slug);
                return (
                  <tr key={r.slug}>
                    <td>
                      <Link href={`/region/${r.slug}`}>
                        <strong>{r.corto}</strong>
                      </Link>
                    </td>
                    <td className="num-col">
                      <strong>{rs.urgencias}</strong>
                    </td>
                    <td className="num-col">{rs.ueh}</td>
                    <td className="num-col">{rs.sar}</td>
                    <td className="num-col">{rs.sapu}</td>
                    <td className="num-col">{rs.sur}</td>
                    <td className="num-col">
                      {rs.comunasConUrgencia} / {r.totalComunas}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section" aria-labelledby="faq-urgencias">
        <h2 id="faq-urgencias">Preguntas Frecuentes sobre la Red de Urgencias</h2>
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
