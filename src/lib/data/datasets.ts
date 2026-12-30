import { fetchWithFallback } from "./fetcher";
import datasetsRaw from "./snapshots/datasets.json";
import type { DataEnvelope, DatasetItem, DatasetsSnapshot } from "./types";

const datasetsSnapshot = datasetsRaw as DatasetsSnapshot;

interface CkanSearchResponse {
  success?: boolean;
  result?: {
    count?: number;
    results?: Array<{
      id?: string;
      name?: string;
      title?: string;
      notes?: string;
      metadata_modified?: string;
      metadata_created?: string;
      num_resources?: number;
      license_title?: string;
      organization?: {
        title?: string;
        name?: string;
      };
      tags?: Array<{ display_name?: string; name?: string }>;
      resources?: Array<{ format?: string }>;
    }>;
  };
}

export interface OfficialDatasetsPayload {
  totalCatalogCount: number;
  datasets: DatasetItem[];
}

export async function getOfficialDatasets(): Promise<DataEnvelope<OfficialDatasetsPayload>> {
  return fetchWithFallback<CkanSearchResponse, OfficialDatasetsPayload>({
    url: "https://datos.gob.cl/api/3/action/package_search?rows=30&sort=metadata_modified%20desc",
    fallback: {
      totalCatalogCount: datasetsSnapshot.totalCatalogCount,
      datasets: datasetsSnapshot.datasets,
    },
    fallbackFetchedAt: datasetsSnapshot.updatedAt,
    sourceName: datasetsSnapshot.sourceName,
    sourceUrl: datasetsSnapshot.sourceUrl,
    ttlSeconds: 3600,
    parseAndValidate: (raw) => {
      const results = raw?.result?.results;
      if (!raw?.success || !Array.isArray(results) || results.length < 5) return null;

      const datasets: DatasetItem[] = results.map((pkg) => {
        const formats = [
          ...new Set(
            (pkg.resources || [])
              .map((r) => String(r.format || "").trim().toUpperCase())
              .filter((f) => f && f.length <= 12)
          ),
        ];
        const tags = (pkg.tags || [])
          .map((t) => String(t.display_name || t.name || "").trim())
          .filter(Boolean)
          .slice(0, 5);
        const notesClean = String(pkg.notes || "")
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 240);
        const slug = String(pkg.name || pkg.id || "dataset");

        return {
          id: String(pkg.id || slug),
          slug,
          title: String(pkg.title || slug).trim(),
          organization: String(pkg.organization?.title || "Estado de Chile").trim(),
          organizationSlug: String(pkg.organization?.name || "estado-de-chile").trim(),
          notes:
            notesClean ||
            "Conjunto de datos públicos oficiales publicados en el portal datos.gob.cl.",
          metadataModified:
            pkg.metadata_modified || pkg.metadata_created || datasetsSnapshot.updatedAt,
          numResources: Number(pkg.num_resources || (pkg.resources || []).length),
          formats,
          tags,
          url: `https://datos.gob.cl/dataset/${slug}`,
          license: String(pkg.license_title || "Datos Abiertos Chile").trim(),
        };
      });

      return {
        totalCatalogCount: Number(raw.result?.count || datasets.length),
        datasets,
      };
    },
  });
}
