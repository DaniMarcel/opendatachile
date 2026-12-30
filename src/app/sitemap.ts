import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/config/site";
import { getDeisSnapshotMeta } from "@/lib/data/salud";
import { getAllComunas, getAllRegiones } from "@/lib/data/territorio";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const lastMod = new Date(getDeisSnapshotMeta().fetchedAt);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: lastMod, changeFrequency: "hourly", priority: 1.0 },
    { url: `${baseUrl}/regiones`, lastModified: lastMod, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/comunas`, lastModified: lastMod, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/urgencias`, lastModified: lastMod, changeFrequency: "daily", priority: 0.95 },
    { url: `${baseUrl}/datasets`, lastModified: lastMod, changeFrequency: "daily", priority: 0.85 },
    { url: `${baseUrl}/fuentes`, lastModified: lastMod, changeFrequency: "weekly", priority: 0.7 },
    { url: `${baseUrl}/acerca`, lastModified: lastMod, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/contacto`, lastModified: lastMod, changeFrequency: "monthly", priority: 0.4 },
    { url: `${baseUrl}/privacidad`, lastModified: lastMod, changeFrequency: "monthly", priority: 0.3 },
    { url: `${baseUrl}/terminos`, lastModified: lastMod, changeFrequency: "monthly", priority: 0.3 },
  ];

  const regionRoutes: MetadataRoute.Sitemap = getAllRegiones().map((r) => ({
    url: `${baseUrl}/region/${r.slug}`,
    lastModified: lastMod,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const comunaRoutes: MetadataRoute.Sitemap = getAllComunas().map((c) => ({
    url: `${baseUrl}/comuna/${c.slug}`,
    lastModified: lastMod,
    changeFrequency: "daily",
    priority: c.poblacion >= 100000 ? 0.85 : 0.75,
  }));

  return [...staticRoutes, ...regionRoutes, ...comunaRoutes];
}
