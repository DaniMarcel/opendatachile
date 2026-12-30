export interface DataMeta {
  sourceName: string;
  sourceUrl: string;
  fetchedAt: string;
  isFallback: boolean;
  ttlSeconds: number;
}

export interface DataEnvelope<T> {
  data: T;
  meta: DataMeta;
}

export interface RegionRecord {
  code: string;
  order: number;
  slug: string;
  nombre: string;
  corto: string;
  capital: string;
  zona: string;
  abreviatura: string;
  totalComunas: number;
  poblacionTotal: number;
  provincias: string[];
}

export interface ComunaRecord {
  code: string;
  slug: string;
  nombre: string;
  provincia: string;
  regionCode: string;
  regionSlug: string;
  regionNombre: string;
  regionCorto: string;
  abreviatura: string;
  lat: number;
  lon: number;
  poblacion: number;
}

export interface TerritorioSnapshot {
  updatedAt: string;
  sourceName: string;
  sourceUrl: string;
  totalRegiones: number;
  totalComunas: number;
  poblacionNacional: number;
  regiones: RegionRecord[];
  comunas: ComunaRecord[];
}

export interface SaludComunaStats {
  vigentes: number;
  urgencias: number;
  sapu: number;
  sar: number;
  sur: number;
  ueh: number;
  hospitales: number;
  cesfam: number;
  cecosf: number;
  postas: number;
  clinicas: number;
}

export interface SaludRegionStats {
  vigentes: number;
  urgencias: number;
  sapu: number;
  sar: number;
  sur: number;
  ueh: number;
  hospitales: number;
  cesfam: number;
  comunasConUrgencia: number;
}

export interface HealthFacility {
  id: string;
  nombre: string;
  tipo: string;
  tieneUrgencia: boolean;
  tipoUrgencia: string;
  clasificacionSapu: string;
  direccion: string;
  telefono: string;
  sistema: string;
  complejidad: string;
  dependencia: string;
  lat: number | null;
  lon: number | null;
}

export interface UrgenciaFacility extends HealthFacility {
  comunaSlug: string;
  comunaNombre: string;
  regionSlug: string;
  regionCorto: string;
}

export interface DeisSummary {
  totalVigentes: number;
  totalUrgencias: number;
  totalSapu: number;
  totalSar: number;
  totalSur: number;
  totalUeh: number;
  totalHospitales: number;
  totalCesfam: number;
  comunasConCentros: number;
  comunasConUrgencias: number;
}

export interface DeisSnapshot {
  updatedAt: string;
  deisLastModified: string;
  sourceName: string;
  sourceUrl: string;
  csvUrl: string;
  summary: DeisSummary;
  statsPorRegion: Record<string, SaludRegionStats>;
  statsPorComuna: Record<string, SaludComunaStats>;
  urgencias: UrgenciaFacility[];
  centrosPorComuna: Record<string, HealthFacility[]>;
}

export interface HolidayItem {
  date: string;
  title: string;
  type: string;
  inalienable: boolean;
  extra: string;
}

export interface KpisSnapshot {
  updatedAt: string;
  economia: {
    fecha: string;
    uf: { valor: number; fecha: string };
    dolar: { valor: number; fecha: string };
    utm: { valor: number; fecha: string };
    euro: { valor: number; fecha: string };
    ipc: { valor: number; fecha: string };
    sourceName: string;
    sourceUrl: string;
  };
  ultimoSismo: {
    date: string;
    hour: string;
    place: string;
    magnitude: number;
    depth: string;
    latitude: number;
    longitude: number;
    infoUrl: string;
    sourceName: string;
    sourceUrl: string;
  };
  proximoFeriado: {
    date: string;
    title: string;
    type: string;
    inalienable: boolean;
    extra: string;
    totalFeriados2027: number;
    sourceName: string;
    sourceUrl: string;
  };
  feriados2027: HolidayItem[];
}

export interface DatasetItem {
  id: string;
  slug: string;
  title: string;
  organization: string;
  organizationSlug: string;
  notes: string;
  metadataModified: string;
  numResources: number;
  formats: string[];
  tags: string[];
  url: string;
  license: string;
}

export interface DatasetsSnapshot {
  updatedAt: string;
  sourceName: string;
  sourceUrl: string;
  apiUrl: string;
  totalCatalogCount: number;
  datasets: DatasetItem[];
}
