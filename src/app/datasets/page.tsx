import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DatasetCatalog } from "@/components/DatasetCatalog";
import { JsonLd } from "@/components/JsonLd";
import { SourceBadge } from "@/components/SourceBadge";
import { getOfficialDatasets } from "@/lib/data/datasets";
import { formatNumber } from "@/lib/format";
import { dataCatalogJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const revalidate = 3600;

export const metadata = buildPageMetadata({
  title: "Catálogo de Datasets Oficiales de Chile (datos.gob.cl)",
  description:
    "Explora los conjuntos de datos abiertos más recientes del Estado de Chile publicados en datos.gob.cl (API CKAN): presupuestos, salud, territorio, educación y economía.",
  path: "/datasets",
  keywords: [
    "datos gob cl",
    "catalogo datos abiertos chile",
    "datasets gobierno de chile",
    "ckan chile",
  ],
});

export default async function DatasetsPage() {
  const datasetsEnv = await getOfficialDatasets();

  return (
    <div className="container">
      <JsonLd
        data={dataCatalogJsonLd(
          datasetsEnv.data.datasets,
          datasetsEnv.data.totalCatalogCount
        )}
      />

      <Breadcrumbs
        items={[
          { name: "Inicio", path: "/" },
          { name: "Catálogo datos.gob.cl", path: "/datasets" },
        ]}
      />

      <span className="section-kicker">Portal de Datos Abiertos del Estado de Chile</span>
      <h1>Catálogo Oficial de Datasets (datos.gob.cl)</h1>

      <p className="lead-capsule">
        El portal oficial <strong>datos.gob.cl</strong> publica{" "}
        <strong>{formatNumber(datasetsEnv.data.totalCatalogCount)} conjuntos de datos abiertos</strong>{" "}
        de ministerios, servicios públicos y municipalidades de Chile. A continuación puedes
        filtrar los 30 conjuntos actualizados más recientemente por organismo, palabra clave o
        formato de descarga (CSV, XLSX, JSON, PDF).
      </p>

      <SourceBadge meta={datasetsEnv.meta} label="API CKAN datos.gob.cl" />

      <AdSlot placement="below-answer" />

      <section className="section" aria-label="Explorador de datasets oficiales">
        <DatasetCatalog
          datasets={datasetsEnv.data.datasets}
          totalCatalogCount={datasetsEnv.data.totalCatalogCount}
        />
      </section>

      <AdSlot placement="pre-footer" />
    </div>
  );
}
