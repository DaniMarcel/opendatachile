import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ComunaDirectory, type ComunaDirectoryItem } from "@/components/ComunaDirectory";
import { SourceBadge } from "@/components/SourceBadge";
import {
  getDeisFreshnessMeta,
  getDeisSummary,
  getSaludStatsByComuna,
} from "@/lib/data/salud";
import { getAllComunas, getAllRegiones, getTerritorioMeta } from "@/lib/data/territorio";
import { formatNumber } from "@/lib/format";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const revalidate = 86400;

export const metadata = buildPageMetadata({
  title: "Directorio de las 346 Comunas de Chile — Código CUT y Red de Salud DEIS",
  description:
    "Busca cualquiera de las 346 comunas de Chile con su código único territorial (CUT), provincia, población estimada, centros de salud vigentes y servicios de urgencia MINSAL DEIS.",
  path: "/comunas",
  keywords: [
    "346 comunas de chile",
    "listado comunas chile",
    "codigo cut comunas chile",
    "centros de salud por comuna",
  ],
});

export default async function ComunasPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  const initialQuery = typeof sp.q === "string" ? sp.q : "";

  const territorioMeta = getTerritorioMeta();
  const regiones = getAllRegiones();
  const comunas = getAllComunas();
  const deisSummary = getDeisSummary();
  const deisMeta = await getDeisFreshnessMeta();

  const items: ComunaDirectoryItem[] = comunas.map((c) => {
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

  return (
    <div className="container">
      <Breadcrumbs
        items={[
          { name: "Inicio", path: "/" },
          { name: "346 Comunas de Chile", path: "/comunas" },
        ]}
      />

      <span className="section-kicker">Espina Territorial Oficial (CUT)</span>
      <h1>Directorio de las {territorioMeta.totalComunas} Comunas de Chile</h1>

      <p className="lead-capsule">
        Explora las <strong>{territorioMeta.totalComunas} comunas</strong> distribuidas en las{" "}
        <strong>{territorioMeta.totalRegiones} regiones de Chile</strong>. Cada ficha comunal reúne
        su código CUT oficial, establecimientos de salud y urgencias MINSAL DEIS (
        <strong>{formatNumber(deisSummary.totalUrgencias)} urgencias activas</strong> en{" "}
        {deisSummary.comunasConUrgencias} comunas) y accesos directos a precios de bencina y
        alertas ciudadanas locales.
      </p>

      <SourceBadge meta={deisMeta} label="Datos territoriales y DEIS" />

      <AdSlot placement="below-answer" />

      <section className="section" aria-label="Buscador interactivo de comunas">
        <ComunaDirectory
          comunas={items}
          regiones={regionOptions}
          initialQuery={initialQuery}
          initialLimit={50}
        />
      </section>

      <section className="section" aria-labelledby="saltar-region">
        <h2 id="saltar-region">Filtrar por región</h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
          {regiones.map((r) => (
            <Link key={r.slug} href={`/region/${r.slug}`} className="btn btn-outline">
              {r.corto} ({r.totalComunas})
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
