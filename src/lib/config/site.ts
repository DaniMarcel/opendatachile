import portalsRegistry from "../../../registry/portals.json";

export interface SisterPortalConfig {
  id: string;
  role: "hub" | "vertical";
  name: string;
  tagline: string;
  description: string;
  repo: string;
  githubUrl: string;
  url: string;
  vercelDeployUrl: string;
  comunaRouteTemplate: string | null;
  regionRouteTemplate: string | null;
  officialSources: string[];
  keyMetrics: string;
}

function normalizeUrl(raw: string | undefined, fallback: string): string {
  const value = (raw || "").trim();
  if (!value) return fallback;
  const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  return withProtocol.replace(/\/+$/, "");
}

export function getSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return normalizeUrl(process.env.NEXT_PUBLIC_SITE_URL, "https://opendatachile.vercel.app");
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return normalizeUrl(
      process.env.VERCEL_PROJECT_PRODUCTION_URL,
      "https://opendatachile.vercel.app"
    );
  }
  if (process.env.VERCEL_URL) {
    return normalizeUrl(process.env.VERCEL_URL, "https://opendatachile.vercel.app");
  }
  return "https://opendatachile.vercel.app";
}

export function getAdSenseId(): string | null {
  const raw = (process.env.NEXT_PUBLIC_ADSENSE_ID || "").trim();
  if (!raw || !/^ca-pub-\d{10,20}$/.test(raw)) return null;
  return raw;
}

export function getGaId(): string | null {
  const raw = (process.env.NEXT_PUBLIC_GA_ID || "").trim();
  if (!raw || !/^G-[A-Z0-9]+$/i.test(raw)) return null;
  return raw;
}

export function getContactEmail(): string {
  return (process.env.NEXT_PUBLIC_CONTACT_EMAIL || "").trim() || "contacto@opendatachile.cl";
}

export function getPortalUrl(portalId: "indicadorchile" | "bencinahoy-chile" | "alertachile"): string {
  if (portalId === "indicadorchile") {
    return normalizeUrl(
      process.env.NEXT_PUBLIC_PORTAL_INDICADORES_URL,
      "https://indicadorchile.vercel.app"
    );
  }
  if (portalId === "bencinahoy-chile") {
    return normalizeUrl(
      process.env.NEXT_PUBLIC_PORTAL_BENCINA_URL,
      "https://bencinahoy-chile.vercel.app"
    );
  }
  return normalizeUrl(
    process.env.NEXT_PUBLIC_PORTAL_ALERTA_URL,
    "https://alertachile.vercel.app"
  );
}

export function getPortfolioPortals(): SisterPortalConfig[] {
  return portalsRegistry.portals.map((p) => {
    let resolvedUrl = p.defaultUrl;
    if (p.id === "opendatachile") {
      resolvedUrl = getSiteUrl();
    } else if (
      p.id === "indicadorchile" ||
      p.id === "bencinahoy-chile" ||
      p.id === "alertachile"
    ) {
      resolvedUrl = getPortalUrl(p.id);
    }

    return {
      id: p.id,
      role: p.role as "hub" | "vertical",
      name: p.name,
      tagline: p.tagline,
      description: p.description,
      repo: p.repo,
      githubUrl: p.githubUrl,
      url: resolvedUrl,
      vercelDeployUrl: p.vercelDeployUrl,
      comunaRouteTemplate: p.comunaRouteTemplate,
      regionRouteTemplate: p.regionRouteTemplate,
      officialSources: p.officialSources,
      keyMetrics: p.keyMetrics,
    };
  });
}

export function getSisterPortals(): SisterPortalConfig[] {
  return getPortfolioPortals().filter((p) => p.role === "vertical");
}

export const SITE_CONFIG = {
  name: "OpenDataChile",
  shortTitle: "OpenDataChile — Portal Maestro de Datos Abiertos de Chile",
  description:
    "Portal cívico independiente de datos abiertos de Chile: espina territorial de 16 regiones y 346 comunas, Red Nacional de Salud y Urgencias MINSAL DEIS y catálogo oficial datos.gob.cl.",
  locale: "es_CL",
  language: "es-CL",
  githubRepoUrl: "https://github.com/DaniMarcel/opendatachile",
  disclaimer:
    "Portal independiente de datos abiertos. No afiliado al Gobierno de Chile; fuentes oficiales citadas en cada página.",
};
