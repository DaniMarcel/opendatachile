import territorioRaw from "./snapshots/territorio.json";
import type { ComunaRecord, RegionRecord, TerritorioSnapshot } from "./types";

const territorio = territorioRaw as TerritorioSnapshot;

const regionesBySlug = new Map<string, RegionRecord>(
  territorio.regiones.map((r) => [r.slug, r])
);

const comunasBySlug = new Map<string, ComunaRecord>(
  territorio.comunas.map((c) => [c.slug, c])
);

const comunasByRegionSlug = new Map<string, ComunaRecord[]>();
for (const c of territorio.comunas) {
  const arr = comunasByRegionSlug.get(c.regionSlug) || [];
  arr.push(c);
  comunasByRegionSlug.set(c.regionSlug, arr);
}

export function getTerritorioMeta() {
  return {
    updatedAt: territorio.updatedAt,
    sourceName: territorio.sourceName,
    sourceUrl: territorio.sourceUrl,
    totalRegiones: territorio.totalRegiones,
    totalComunas: territorio.totalComunas,
    poblacionNacional: territorio.poblacionNacional,
  };
}

export function getAllRegiones(): RegionRecord[] {
  return territorio.regiones;
}

export function getRegionBySlug(slug: string): RegionRecord | undefined {
  return regionesBySlug.get(slug);
}

export function getAllComunas(): ComunaRecord[] {
  return territorio.comunas;
}

export function getComunaBySlug(slug: string): ComunaRecord | undefined {
  return comunasBySlug.get(slug);
}

export function getComunasByRegion(regionSlug: string): ComunaRecord[] {
  return comunasByRegionSlug.get(regionSlug) || [];
}

/**
 * Devuelve los slugs de las top N comunas por población para pre-renderizar
 * en generateStaticParams (el resto de las 346 comunas se genera on-demand vía ISR).
 */
export function getTopComunaSlugs(limit = 60): string[] {
  return [...territorio.comunas]
    .sort((a, b) => b.poblacion - a.poblacion)
    .slice(0, limit)
    .map((c) => c.slug);
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export interface NearbyComuna {
  comuna: ComunaRecord;
  distanceKm: number;
}

export function getNearbyComunas(target: ComunaRecord, limit = 6): NearbyComuna[] {
  return territorio.comunas
    .filter((c) => c.slug !== target.slug)
    .map((c) => ({
      comuna: c,
      distanceKm: Math.round(haversineKm(target.lat, target.lon, c.lat, c.lon)),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}
