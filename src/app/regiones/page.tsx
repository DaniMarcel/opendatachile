import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SourceBadge } from "@/components/SourceBadge";
import {
  getDeisFreshnessMeta,
  getDeisSummary,
  getSaludStatsByRegion,
} from "@/lib/data/salud";
import { getAllRegiones, getTerritorioMeta } from "@/lib/data/territorio";
import { formatNumber } from "@/lib/format";
import { buildPageMetadata } from "@/lib/seo/metadata";
import styles from "../page.module.css";

export const revalidate = 86400;

export const metadata = buildPageMetadata({
  title: "16 Regiones de Chile — Comunas, Población y Red de Urgencias DEIS",
  description:
    "Tabla comparativa oficial de las 16 regiones de Chile de norte a sur con sus 346 comunas, población estimada, centros de salud vigentes y servicios de urgencia MINSAL DEIS.",
  path: "/regiones",
  keywords: [
    "regiones de chile",
    "16 regiones de chile",
    "comunas por region chile",
    "urgencias por region minsal",
  ],
});

export default async function RegionesPage() {
  const regiones = getAllRegiones();
  const territorioMeta = getTerritorioMeta();
  const deisSummary = getDeisSummary();
  const deisMeta = await getDeisFreshnessMeta();

  return (
    <div className="container">
      <Breadcrumbs
        items={[
          { name: "Inicio", path: "/" },
          { name: "Regiones de Chile", path: "/regiones" },
        ]}
      />

      <span className="section-kicker">División Político-Administrativa</span>
      <h1>Las 16 Regiones de Chile</h1>

      <p className="lead-capsule">
        Chile se organiza administrativamente en <strong>{territorioMeta.totalRegiones} regiones</strong>,{" "}
        agrupadas de norte a sur desde Arica y Parinacota hasta Magallanes y de la Antártica
        Chilena, totalizando <strong>{territorioMeta.totalComunas} comunas</strong> y una red
        vigente de <strong>{formatNumber(deisSummary.totalVigentes)} establecimientos de salud</strong>{" "}
        con <strong>{formatNumber(deisSummary.totalUrgencias)} servicios de urgencia</strong>{" "}
        (SAPU, SAR, SUR y Hospitales UEH).
      </p>

      <SourceBadge meta={deisMeta} label="Catastro MINSAL DEIS" />

      <AdSlot placement="below-answer" />

      <section className="section" aria-labelledby="tabla-regiones">
        <h2 id="tabla-regiones">Comparativa Regional (Norte a Sur)</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Región</th>
                <th>Capital</th>
                <th>Macrozona</th>
                <th className="num-col">Comunas</th>
                <th className="num-col">Población est.</th>
                <th className="num-col">Centros DEIS</th>
                <th className="num-col">Urgencias</th>
                <th className="num-col">Hospitales</th>
              </tr>
            </thead>
            <tbody>
              {regiones.map((region) => {
                const stats = getSaludStatsByRegion(region.slug);
                return (
                  <tr key={region.slug}>
                    <td>
                      <Link href={`/region/${region.slug}`}>
                        <strong>{region.nombre}</strong>
                      </Link>
                    </td>
                    <td>{region.capital}</td>
                    <td>{region.zona}</td>
                    <td className="num-col">{region.totalComunas}</td>
                    <td className="num-col">{formatNumber(region.poblacionTotal)}</td>
                    <td className="num-col">{formatNumber(stats.vigentes)}</td>
                    <td className="num-col">
                      <span className="tag tag-urgent">{stats.urgencias}</span>
                    </td>
                    <td className="num-col">{stats.hospitales}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section" aria-labelledby="explorar-regiones">
        <h2 id="explorar-regiones">Acceso directo por región</h2>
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
                <span className="muted small">
                  Capital: {region.capital} · {region.provincias.length} provincias
                </span>
                <span className={styles.regionStats}>
                  {region.totalComunas} comunas · {stats.urgencias} urgencias
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
