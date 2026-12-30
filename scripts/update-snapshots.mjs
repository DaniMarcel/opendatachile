#!/usr/bin/env node
/**
 * scripts/update-snapshots.mjs
 *
 * Descarga y valida en vivo datos oficiales abiertos de Chile para generar
 * snapshots JSON verificados en src/lib/data/snapshots/ (escritura atómica).
 *
 * Fuentes:
 * 1. CUT 346 Comunas y 16 Regiones (chile-hub / BCN)
 * 2. MINSAL DEIS Establecimientos de Salud Vigentes y Urgencias (datos.gob.cl CKAN)
 * 3. KPIs Nacionales: Banco Central (mindicador.cl + Boostr IPC), Sismos CSN y Feriados 2027 (Boostr)
 * 4. Catálogo Oficial datos.gob.cl (CKAN package_search)
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SNAPSHOT_DIR = path.resolve(__dirname, "../src/lib/data/snapshots");

const REGION_META = {
  "15": {
    order: 1,
    slug: "arica-y-parinacota",
    nombre: "Región de Arica y Parinacota",
    corto: "Arica y Parinacota",
    capital: "Arica",
    zona: "Norte Grande",
  },
  "01": {
    order: 2,
    slug: "tarapaca",
    nombre: "Región de Tarapacá",
    corto: "Tarapacá",
    capital: "Iquique",
    zona: "Norte Grande",
  },
  "02": {
    order: 3,
    slug: "antofagasta",
    nombre: "Región de Antofagasta",
    corto: "Antofagasta",
    capital: "Antofagasta",
    zona: "Norte Grande",
  },
  "03": {
    order: 4,
    slug: "atacama",
    nombre: "Región de Atacama",
    corto: "Atacama",
    capital: "Copiapó",
    zona: "Norte Chico",
  },
  "04": {
    order: 5,
    slug: "coquimbo",
    nombre: "Región de Coquimbo",
    corto: "Coquimbo",
    capital: "La Serena",
    zona: "Norte Chico",
  },
  "05": {
    order: 6,
    slug: "valparaiso",
    nombre: "Región de Valparaíso",
    corto: "Valparaíso",
    capital: "Valparaíso",
    zona: "Zona Central",
  },
  "13": {
    order: 7,
    slug: "metropolitana",
    nombre: "Región Metropolitana de Santiago",
    corto: "Metropolitana",
    capital: "Santiago",
    zona: "Zona Central",
  },
  "06": {
    order: 8,
    slug: "ohiggins",
    nombre: "Región del Libertador General Bernardo O'Higgins",
    corto: "O'Higgins",
    capital: "Rancagua",
    zona: "Zona Central",
  },
  "07": {
    order: 9,
    slug: "maule",
    nombre: "Región del Maule",
    corto: "Maule",
    capital: "Talca",
    zona: "Zona Central",
  },
  "16": {
    order: 10,
    slug: "nuble",
    nombre: "Región de Ñuble",
    corto: "Ñuble",
    capital: "Chillán",
    zona: "Zona Sur",
  },
  "08": {
    order: 11,
    slug: "biobio",
    nombre: "Región del Biobío",
    corto: "Biobío",
    capital: "Concepción",
    zona: "Zona Sur",
  },
  "09": {
    order: 12,
    slug: "araucania",
    nombre: "Región de La Araucanía",
    corto: "La Araucanía",
    capital: "Temuco",
    zona: "Zona Sur",
  },
  "14": {
    order: 13,
    slug: "los-rios",
    nombre: "Región de Los Ríos",
    corto: "Los Ríos",
    capital: "Valdivia",
    zona: "Zona Sur",
  },
  "10": {
    order: 14,
    slug: "los-lagos",
    nombre: "Región de Los Lagos",
    corto: "Los Lagos",
    capital: "Puerto Montt",
    zona: "Zona Sur",
  },
  "11": {
    order: 15,
    slug: "aysen",
    nombre: "Región de Aysén del General Carlos Ibáñez del Campo",
    corto: "Aysén",
    capital: "Coyhaique",
    zona: "Zona Austral",
  },
  "12": {
    order: 16,
    slug: "magallanes",
    nombre: "Región de Magallanes y de la Antártica Chilena",
    corto: "Magallanes",
    capital: "Punta Arenas",
    zona: "Zona Austral",
  },
};

function slugify(input) {
  return String(input || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeNameKey(input) {
  return slugify(input);
}

async function fetchJson(url, timeoutMs = 15000) {
  const res = await fetch(url, {
    headers: {
      "User-Agent": "OpenDataChile-SnapshotBot/1.0 (+https://github.com/DaniMarcel/opendatachile)",
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} al consultar ${url}`);
  }
  return res.json();
}

async function fetchText(url, timeoutMs = 20000) {
  const res = await fetch(url, {
    headers: {
      "User-Agent": "OpenDataChile-SnapshotBot/1.0 (+https://github.com/DaniMarcel/opendatachile)",
    },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} al descargar ${url}`);
  }
  return res.text();
}

async function atomicWriteJson(filename, payload, compact = false) {
  await fs.mkdir(SNAPSHOT_DIR, { recursive: true });
  const target = path.join(SNAPSHOT_DIR, filename);
  const tmp = `${target}.tmp`;
  const content = compact ? `${JSON.stringify(payload)}\n` : `${JSON.stringify(payload, null, 2)}\n`;
  await fs.writeFile(tmp, content, "utf8");
  await fs.rename(tmp, target);
  const stats = await fs.stat(target);
  console.log(`  ✓ ${filename} (${(stats.size / 1024).toFixed(1)} KB)`);
}

function parseSemicolonLine(line) {
  const cols = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ";" && !inQuotes) {
      cols.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  cols.push(cur);
  return cols;
}

function cleanPhone(raw) {
  const cleaned = String(raw || "")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned || cleaned === "0" || cleaned.toLowerCase() === "no aplica" || cleaned === "-") {
    return "";
  }
  return cleaned;
}

function buildAddress(tipoVia, nombreVia, numero) {
  const tv = String(tipoVia || "").trim();
  const nv = String(nombreVia || "").trim();
  const num = String(numero || "").trim();
  if (!nv || nv.toLowerCase() === "no aplica") return "";
  const prefix =
    tv &&
    tv.toLowerCase() !== "no aplica" &&
    tv.toLowerCase() !== "otro" &&
    !nv.toLowerCase().startsWith(tv.toLowerCase())
      ? `${tv} `
      : "";
  const suffix = num && num !== "0" && num.toLowerCase() !== "s/n" ? ` ${num}` : num.toLowerCase() === "s/n" ? " S/N" : "";
  return `${prefix}${nv}${suffix}`.replace(/\s+/g, " ").trim();
}

function toNumberOrNull(val) {
  const cleaned = String(val || "").trim().replace(",", ".");
  if (!cleaned) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) && n !== 0 ? Number(n.toFixed(6)) : null;
}

function facilityPriority(f) {
  if (f.tieneUrgencia) {
    if (f.tipoUrgencia.includes("UEH") || f.tipo.toLowerCase().includes("hospital")) return 1;
    if (f.tipoUrgencia.includes("SAR")) return 2;
    if (f.tipoUrgencia.includes("SAPU")) return 3;
    if (f.tipoUrgencia.includes("SUR")) return 4;
    return 5;
  }
  const t = f.tipo.toLowerCase();
  if (t.includes("hospital")) return 6;
  if (t.includes("cesfam")) return 7;
  if (t.includes("cecosf")) return 8;
  if (t.includes("clínica") && !t.includes("dental")) return 9;
  if (t.includes("posta")) return 10;
  return 11;
}

async function updateTerritorio() {
  const url = "https://tooltician.com/chile-hub/data/normalized/comunas.json";
  const raw = await fetchJson(url);
  if (!Array.isArray(raw) || raw.length < 340) {
    throw new Error(`Se esperaban 346 comunas, se recibieron ${Array.isArray(raw) ? raw.length : "no-array"}`);
  }

  const seenSlugs = new Set();
  const comunas = raw.map((item) => {
    const regionCode = String(item.codigo_region).padStart(2, "0");
    const regionInfo = REGION_META[regionCode];
    if (!regionInfo) {
      throw new Error(`Código de región desconocido: ${regionCode}`);
    }
    const code = String(item.codigo_comuna).padStart(5, "0");
    const nombre = String(item.nombre_comuna).trim();
    let slug = slugify(nombre);
    if (seenSlugs.has(slug)) {
      slug = `${slug}-${regionInfo.slug}`;
    }
    seenSlugs.add(slug);

    return {
      code,
      slug,
      nombre,
      provincia: String(item.nombre_provincia || "").trim(),
      regionCode,
      regionSlug: regionInfo.slug,
      regionNombre: regionInfo.nombre,
      regionCorto: regionInfo.corto,
      abreviatura: String(item.abreviatura || "").trim(),
      lat: Number(Number(item.latitud_cabecera || 0).toFixed(4)),
      lon: Number(Number(item.longitud_cabecera || 0).toFixed(4)),
      poblacion: Number(item.poblacion_estimada || 0),
    };
  });

  comunas.sort((a, b) => a.nombre.localeCompare(b.nombre, "es-CL"));

  const regionMap = new Map();
  for (const [code, meta] of Object.entries(REGION_META)) {
    regionMap.set(code, {
      code,
      order: meta.order,
      slug: meta.slug,
      nombre: meta.nombre,
      corto: meta.corto,
      capital: meta.capital,
      zona: meta.zona,
      abreviatura: "",
      totalComunas: 0,
      poblacionTotal: 0,
      provincias: new Set(),
    });
  }

  for (const c of comunas) {
    const reg = regionMap.get(c.regionCode);
    reg.totalComunas += 1;
    reg.poblacionTotal += c.poblacion;
    reg.abreviatura = c.abreviatura || reg.abreviatura;
    if (c.provincia) reg.provincias.add(c.provincia);
  }

  const regiones = [...regionMap.values()]
    .sort((a, b) => a.order - b.order)
    .map((r) => ({
      code: r.code,
      order: r.order,
      slug: r.slug,
      nombre: r.nombre,
      corto: r.corto,
      capital: r.capital,
      zona: r.zona,
      abreviatura: r.abreviatura,
      totalComunas: r.totalComunas,
      poblacionTotal: r.poblacionTotal,
      provincias: [...r.provincias].sort((a, b) => a.localeCompare(b, "es-CL")),
    }));

  const snapshot = {
    updatedAt: new Date().toISOString(),
    sourceName: "Código Único Territorial (CUT) — SUBDERE / BCN (vía chile-hub CC-BY)",
    sourceUrl: url,
    totalRegiones: regiones.length,
    totalComunas: comunas.length,
    poblacionNacional: regiones.reduce((acc, r) => acc + r.poblacionTotal, 0),
    regiones,
    comunas,
  };

  await atomicWriteJson("territorio.json", snapshot);
  return snapshot;
}

async function updateDeisSalud(territorio) {
  const pkgUrl = "https://datos.gob.cl/api/3/action/package_show?id=establecimientos-de-salud-vigentes";
  const pkg = await fetchJson(pkgUrl);
  const resources = pkg?.result?.resources || [];
  const csvRes = resources.find(
    (r) =>
      String(r.format || "").toLowerCase() === "csv" ||
      String(r.url || "").toLowerCase().endsWith(".csv")
  );
  if (!csvRes?.url) {
    throw new Error("No se encontró recurso CSV vigente en MINSAL DEIS");
  }

  const csvText = await fetchText(csvRes.url, 25000);
  const lines = csvText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 1000) {
    throw new Error(`CSV DEIS incompleto (${lines.length} líneas)`);
  }

  const headers = parseSemicolonLine(lines[0]).map((h) => h.replace(/^\uFEFF/, "").trim());
  const idx = Object.fromEntries(headers.map((h, i) => [h, i]));

  const comunaByCode = new Map(territorio.comunas.map((c) => [c.code, c]));
  const comunaByName = new Map(territorio.comunas.map((c) => [normalizeNameKey(c.nombre), c]));

  const statsPorComuna = {};
  for (const c of territorio.comunas) {
    statsPorComuna[c.slug] = {
      vigentes: 0,
      urgencias: 0,
      sapu: 0,
      sar: 0,
      sur: 0,
      ueh: 0,
      hospitales: 0,
      cesfam: 0,
      cecosf: 0,
      postas: 0,
      clinicas: 0,
    };
  }

  const urgenciasList = [];
  const allByComuna = new Map();

  let totalVigentes = 0;
  let totalUrgencias = 0;
  let totalSapu = 0;
  let totalSar = 0;
  let totalSur = 0;
  let totalUeh = 0;
  let totalHospitales = 0;
  let totalCesfam = 0;

  for (let i = 1; i < lines.length; i++) {
    const cols = parseSemicolonLine(lines[i]);
    const estado = String(cols[idx.EstadoFuncionamiento] || "").trim();
    if (!estado.toLowerCase().includes("vigente")) continue;

    const rawCode = String(cols[idx.ComunaCodigo] || "").trim();
    const paddedCode = /^\d+$/.test(rawCode) ? rawCode.padStart(5, "0") : "";
    const rawComunaName = String(cols[idx.ComunaGlosa] || "").trim();

    let comuna = paddedCode ? comunaByCode.get(paddedCode) : undefined;
    if (!comuna && rawComunaName) {
      comuna = comunaByName.get(normalizeNameKey(rawComunaName));
    }
    if (!comuna) continue;

    totalVigentes += 1;
    const stats = statsPorComuna[comuna.slug];
    stats.vigentes += 1;

    const tipo = String(cols[idx.TipoEstablecimientoGlosa] || "").trim();
    const tipoLower = tipo.toLowerCase();
    const nombre = String(cols[idx.EstablecimientoGlosa] || "").trim();
    const urgFlag = String(cols[idx.TieneServicioUrgencia] || "").trim().toUpperCase();
    const tieneUrgencia = urgFlag === "SI" || urgFlag === "SÍ";
    const tipoUrgenciaRaw = String(cols[idx.TipoUrgencia] || "").trim();
    const tipoUrgencia = tipoUrgenciaRaw.toLowerCase() === "no aplica" ? "" : tipoUrgenciaRaw;
    const sapuRaw = String(cols[idx.ClasificacionTipoSapu] || "").trim();
    const clasificacionSapu = sapuRaw.toLowerCase() === "no aplica" ? "" : sapuRaw;

    if (tipoLower.includes("hospital") && !tipoLower.includes("día")) {
      stats.hospitales += 1;
      totalHospitales += 1;
    } else if (tipoLower.includes("cesfam")) {
      stats.cesfam += 1;
      totalCesfam += 1;
    } else if (tipoLower.includes("cecosf")) {
      stats.cecosf += 1;
    } else if (tipoLower.includes("posta")) {
      stats.postas += 1;
    } else if (tipoLower.includes("clínica") && !tipoLower.includes("dental")) {
      stats.clinicas += 1;
    }

    if (tieneUrgencia) {
      totalUrgencias += 1;
      stats.urgencias += 1;
      const uLower = tipoUrgencia.toLowerCase();
      if (uLower.includes("sar")) {
        stats.sar += 1;
        totalSar += 1;
      } else if (uLower.includes("sapu")) {
        stats.sapu += 1;
        totalSapu += 1;
      } else if (uLower.includes("sur")) {
        stats.sur += 1;
        totalSur += 1;
      } else if (uLower.includes("hospitalaria") || uLower.includes("ueh")) {
        stats.ueh += 1;
        totalUeh += 1;
      }
    }

    const facility = {
      id: String(cols[idx.EstablecimientoCodigo] || `${comuna.code}-${i}`).trim(),
      nombre,
      tipo,
      tieneUrgencia,
      tipoUrgencia,
      clasificacionSapu,
      direccion: buildAddress(cols[idx.TipoViaGlosa], cols[idx.NombreVia], cols[idx.Numero]),
      telefono: cleanPhone(cols[idx.TelefonoMovil_TelefonoFijo]),
      sistema: String(cols[idx.TipoSistemaSaludGlosa] || "").trim(),
      complejidad: String(cols[idx.NivelComplejidadEstabGlosa] || "").trim(),
      dependencia: String(cols[idx.DependenciaAdministrativa] || "").trim(),
      lat: toNumberOrNull(cols[idx.Latitud]),
      lon: toNumberOrNull(cols[idx.Longitud]),
    };

    if (tieneUrgencia) {
      urgenciasList.push({
        ...facility,
        comunaSlug: comuna.slug,
        comunaNombre: comuna.nombre,
        regionSlug: comuna.regionSlug,
        regionCorto: comuna.regionCorto,
      });
    }

    if (!allByComuna.has(comuna.slug)) {
      allByComuna.set(comuna.slug, []);
    }
    allByComuna.get(comuna.slug).push(facility);
  }

  // Ordenar urgencias nacionales por prioridad clínica y nombre
  urgenciasList.sort((a, b) => {
    const pa = facilityPriority(a);
    const pb = facilityPriority(b);
    if (pa !== pb) return pa - pb;
    return a.comunaNombre.localeCompare(b.comunaNombre, "es-CL") || a.nombre.localeCompare(b.nombre, "es-CL");
  });

  // Guardar centros destacados por comuna (todos los de urgencia + principales Hospitales/CESFAM/CECOSF/Postas)
  const centrosPorComuna = {};
  for (const [slug, list] of allByComuna.entries()) {
    list.sort((a, b) => {
      const pa = facilityPriority(a);
      const pb = facilityPriority(b);
      if (pa !== pb) return pa - pb;
      return a.nombre.localeCompare(b.nombre, "es-CL");
    });
    const urgentOnes = list.filter((f) => f.tieneUrgencia);
    const nonUrgentPrimary = list.filter((f) => !f.tieneUrgencia && facilityPriority(f) <= 10);
    const combined = [...urgentOnes, ...nonUrgentPrimary].slice(0, Math.max(urgentOnes.length + 12, 18));
    centrosPorComuna[slug] = combined;
  }

  // Resumen por región
  const statsPorRegion = {};
  for (const r of territorio.regiones) {
    statsPorRegion[r.slug] = {
      vigentes: 0,
      urgencias: 0,
      sapu: 0,
      sar: 0,
      sur: 0,
      ueh: 0,
      hospitales: 0,
      cesfam: 0,
      comunasConUrgencia: 0,
    };
  }
  for (const c of territorio.comunas) {
    const cs = statsPorComuna[c.slug];
    const rs = statsPorRegion[c.regionSlug];
    rs.vigentes += cs.vigentes;
    rs.urgencias += cs.urgencias;
    rs.sapu += cs.sapu;
    rs.sar += cs.sar;
    rs.sur += cs.sur;
    rs.ueh += cs.ueh;
    rs.hospitales += cs.hospitales;
    rs.cesfam += cs.cesfam;
    if (cs.urgencias > 0) rs.comunasConUrgencia += 1;
  }

  const comunasConCentros = Object.values(statsPorComuna).filter((s) => s.vigentes > 0).length;
  const comunasConUrgencias = Object.values(statsPorComuna).filter((s) => s.urgencias > 0).length;

  const snapshot = {
    updatedAt: new Date().toISOString(),
    deisLastModified: csvRes.last_modified || pkg?.result?.metadata_modified || new Date().toISOString(),
    sourceName: "MINSAL DEIS — Establecimientos de Salud Vigentes (datos.gob.cl)",
    sourceUrl: "https://datos.gob.cl/dataset/establecimientos-de-salud-vigentes",
    csvUrl: csvRes.url,
    summary: {
      totalVigentes,
      totalUrgencias,
      totalSapu,
      totalSar,
      totalSur,
      totalUeh,
      totalHospitales,
      totalCesfam,
      comunasConCentros,
      comunasConUrgencias,
    },
    statsPorRegion,
    statsPorComuna,
    urgencias: urgenciasList,
    centrosPorComuna,
  };

  await atomicWriteJson("deis-salud.json", snapshot, true);
  return snapshot;
}

async function updateKpis() {
  const [mindicador, boostrEcon, quakesRes, holidaysRes] = await Promise.all([
    fetchJson("https://mindicador.cl/api"),
    fetchJson("https://api.boostr.cl/economy/indicators.json").catch(() => null),
    fetchJson("https://api.boostr.cl/earthquakes/recent.json"),
    fetchJson("https://api.boostr.cl/holidays/2027.json"),
  ]);

  if (!mindicador?.uf?.valor || !mindicador?.dolar?.valor) {
    throw new Error("Respuesta inválida de mindicador.cl");
  }

  const quakes = Array.isArray(quakesRes?.data) ? quakesRes.data : [];
  const holidays2027 = Array.isArray(holidaysRes?.data) ? holidaysRes.data : [];
  if (quakes.length === 0 || holidays2027.length === 0) {
    throw new Error("Respuesta incompleta de Boostr (sismos o feriados 2027)");
  }

  const latestQuake = quakes[0];
  const nextHoliday = holidays2027[0];

  const snapshot = {
    updatedAt: new Date().toISOString(),
    economia: {
      fecha: mindicador.fecha || new Date().toISOString(),
      uf: { valor: Number(mindicador.uf.valor), fecha: mindicador.uf.fecha },
      dolar: { valor: Number(mindicador.dolar.valor), fecha: mindicador.dolar.fecha },
      utm: { valor: Number(mindicador.utm?.valor || 0), fecha: mindicador.utm?.fecha || mindicador.fecha },
      euro: { valor: Number(mindicador.euro?.valor || 0), fecha: mindicador.euro?.fecha || mindicador.fecha },
      ipc: boostrEcon?.data?.ipc
        ? { valor: Number(boostrEcon.data.ipc.value), fecha: boostrEcon.data.ipc.date }
        : { valor: Number(mindicador.ipc?.valor || 0), fecha: mindicador.ipc?.fecha || mindicador.fecha },
      sourceName: "Banco Central de Chile (vía mindicador.cl y Boostr)",
      sourceUrl: "https://mindicador.cl/api",
    },
    ultimoSismo: {
      date: latestQuake.date,
      hour: latestQuake.hour,
      place: latestQuake.place,
      magnitude: Number(latestQuake.magnitude),
      depth: latestQuake.depth,
      latitude: Number(latestQuake.latitude),
      longitude: Number(latestQuake.longitude),
      infoUrl: latestQuake.info || "https://www.sismologia.cl",
      sourceName: "Centro Sismológico Nacional (vía Boostr)",
      sourceUrl: "https://api.boostr.cl/earthquakes/recent.json",
    },
    proximoFeriado: {
      date: nextHoliday.date,
      title: nextHoliday.title,
      type: nextHoliday.type,
      inalienable: Boolean(nextHoliday.inalienable),
      extra: nextHoliday.extra || nextHoliday.type,
      totalFeriados2027: holidays2027.length,
      sourceName: "Feriados Legales de Chile 2027 (vía Boostr)",
      sourceUrl: "https://api.boostr.cl/holidays/2027.json",
    },
    feriados2027: holidays2027.slice(0, 20),
  };

  await atomicWriteJson("kpis.json", snapshot);
  return snapshot;
}

async function updateDatasets() {
  const url = "https://datos.gob.cl/api/3/action/package_search?rows=30&sort=metadata_modified%20desc";
  const res = await fetchJson(url);
  const results = res?.result?.results;
  if (!Array.isArray(results) || results.length < 10) {
    throw new Error("Respuesta inválida del catálogo datos.gob.cl");
  }

  const datasets = results.map((pkg) => {
    const formats = [
      ...new Set(
        (pkg.resources || [])
          .map((r) => String(r.format || "").trim().toUpperCase())
          .filter((f) => f && f.length <= 12)
      ),
    ];
    const tags = (pkg.tags || []).map((t) => String(t.display_name || t.name || "").trim()).filter(Boolean).slice(0, 5);
    const notesClean = String(pkg.notes || "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 240);

    return {
      id: pkg.id,
      slug: pkg.name,
      title: String(pkg.title || pkg.name).trim(),
      organization: String(pkg.organization?.title || "Estado de Chile").trim(),
      organizationSlug: String(pkg.organization?.name || "estado-de-chile").trim(),
      notes: notesClean || "Conjunto de datos públicos oficiales publicados en el portal datos.gob.cl.",
      metadataModified: pkg.metadata_modified || pkg.metadata_created || new Date().toISOString(),
      numResources: Number(pkg.num_resources || (pkg.resources || []).length),
      formats,
      tags,
      url: `https://datos.gob.cl/dataset/${pkg.name}`,
      license: String(pkg.license_title || "Datos Abiertos Chile").trim(),
    };
  });

  const snapshot = {
    updatedAt: new Date().toISOString(),
    sourceName: "Portal de Datos Abiertos del Estado de Chile (datos.gob.cl CKAN)",
    sourceUrl: "https://datos.gob.cl/dataset",
    apiUrl: url,
    totalCatalogCount: Number(res.result.count || datasets.length),
    datasets,
  };

  await atomicWriteJson("datasets.json", snapshot);
  return snapshot;
}

async function main() {
  console.log("Actualizando snapshots verificados de OpenDataChile...");
  const territorio = await updateTerritorio();
  const [deis, kpis, datasets] = await Promise.all([
    updateDeisSalud(territorio),
    updateKpis(),
    updateDatasets(),
  ]);

  console.log("\nResumen de snapshots generados:");
  console.log(`- Territorio: ${territorio.totalRegiones} regiones, ${territorio.totalComunas} comunas`);
  console.log(
    `- MINSAL DEIS: ${deis.summary.totalVigentes} establecimientos vigentes, ${deis.summary.totalUrgencias} servicios de urgencia en ${deis.summary.comunasConUrgencias} comunas`
  );
  console.log(
    `- KPIs: UF $${kpis.economia.uf.valor} | USD $${kpis.economia.dolar.valor} | Sismo M${kpis.ultimoSismo.magnitude} | Feriado ${kpis.proximoFeriado.title} (${kpis.proximoFeriado.date})`
  );
  console.log(`- datos.gob.cl: ${datasets.datasets.length} datasets recientes de ${datasets.totalCatalogCount} oficiales`);
}

main().catch((err) => {
  console.error("Error actualizando snapshots:", err);
  process.exit(1);
});
