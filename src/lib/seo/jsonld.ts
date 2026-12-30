import { getSiteUrl, SITE_CONFIG } from "@/lib/config/site";
import type { DatasetItem, HealthFacility } from "@/lib/data/types";

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export function organizationJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_CONFIG.name,
    url: siteUrl,
    description: SITE_CONFIG.description,
    sameAs: [SITE_CONFIG.githubRepoUrl],
  };
}

export function websiteJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_CONFIG.name,
    url: siteUrl,
    inLanguage: "es-CL",
    description: SITE_CONFIG.description,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/comunas?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbJsonLd(items: BreadcrumbItem[]) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.path === "/" ? siteUrl : `${siteUrl}${item.path}`,
    })),
  };
}

export function faqPageJsonLd(faqs: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function dataCatalogJsonLd(datasets: DatasetItem[], totalCount: number) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "DataCatalog",
    name: "Catálogo de Datos Abiertos de Chile — OpenDataChile",
    url: `${siteUrl}/datasets`,
    inLanguage: "es-CL",
    description: `Índice estructurado de ${totalCount} conjuntos de datos públicos del Estado de Chile publicados en datos.gob.cl.`,
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
      url: siteUrl,
    },
    dataset: datasets.slice(0, 15).map((d) => ({
      "@type": "Dataset",
      name: d.title,
      description: d.notes,
      url: d.url,
      dateModified: d.metadataModified,
      creator: {
        "@type": "Organization",
        name: d.organization,
      },
      distribution: d.formats.map((fmt) => ({
        "@type": "DataDownload",
        encodingFormat: fmt,
        contentUrl: d.url,
      })),
    })),
  };
}

export function comunaHealthItemListJsonLd(
  comunaNombre: string,
  regionNombre: string,
  facilities: HealthFacility[],
  pagePath: string
) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Establecimientos de Salud y Urgencias en ${comunaNombre}, ${regionNombre}`,
    url: `${siteUrl}${pagePath}`,
    numberOfItems: facilities.length,
    itemListElement: facilities.slice(0, 12).map((f, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": f.tipo.toLowerCase().includes("hospital") ? "Hospital" : "MedicalClinic",
        name: f.nombre,
        address: {
          "@type": "PostalAddress",
          streetAddress: f.direccion || undefined,
          addressLocality: comunaNombre,
          addressRegion: regionNombre,
          addressCountry: "CL",
        },
        ...(f.telefono ? { telephone: f.telefono } : {}),
        ...(f.lat && f.lon
          ? {
              geo: {
                "@type": "GeoCoordinates",
                latitude: f.lat,
                longitude: f.lon,
              },
            }
          : {}),
      },
    })),
  };
}
