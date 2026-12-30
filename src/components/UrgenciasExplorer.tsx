"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { UrgenciaFacility } from "@/lib/data/types";
import { buildGoogleMapsUrl, sanitizePhoneHref } from "@/lib/format";
import type { RegionOption } from "./ComunaDirectory";
import styles from "./Explorer.module.css";

interface UrgenciasExplorerProps {
  urgencias: UrgenciaFacility[];
  regiones: RegionOption[];
}

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function UrgenciasExplorer({ urgencias, regiones }: UrgenciasExplorerProps) {
  const [query, setQuery] = useState("");
  const [regionSlug, setRegionSlug] = useState("all");
  const [tipoFilter, setTipoFilter] = useState("all");
  const [limit, setLimit] = useState(50);

  const filtered = useMemo(() => {
    const q = normalize(query);
    return urgencias.filter((u) => {
      if (regionSlug !== "all" && u.regionSlug !== regionSlug) return false;
      if (tipoFilter !== "all") {
        const tu = normalize(u.tipoUrgencia || u.tipo);
        if (tipoFilter === "ueh" && !tu.includes("hospitalaria") && !tu.includes("ueh")) {
          return false;
        }
        if (tipoFilter === "sar" && !tu.includes("sar")) return false;
        if (tipoFilter === "sapu" && !tu.includes("sapu")) return false;
        if (tipoFilter === "sur" && !tu.includes("sur")) return false;
      }
      if (!q) return true;
      return (
        normalize(u.nombre).includes(q) ||
        normalize(u.comunaNombre).includes(q) ||
        normalize(u.regionCorto).includes(q) ||
        normalize(u.direccion).includes(q)
      );
    });
  }, [urgencias, query, regionSlug, tipoFilter]);

  const visible = filtered.slice(0, limit);
  const hasFilters = query.trim().length > 0 || regionSlug !== "all" || tipoFilter !== "all";

  return (
    <div>
      <div className={styles.controls}>
        <div className={styles.field}>
          <label htmlFor="urg-search" className={styles.label}>
            Buscar hospital, SAR, SAPU, comuna o dirección
          </label>
          <input
            id="urg-search"
            type="search"
            className={styles.input}
            placeholder="Ej.: Hospital Sótero del Río, SAR Maipú, Temuco..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(50);
            }}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="urg-region" className={styles.label}>
            Región
          </label>
          <select
            id="urg-region"
            className={styles.select}
            value={regionSlug}
            onChange={(e) => {
              setRegionSlug(e.target.value);
              setLimit(50);
            }}
          >
            <option value="all">Todas las regiones (16)</option>
            {regiones.map((r) => (
              <option key={r.slug} value={r.slug}>
                {r.corto}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="urg-tipo" className={styles.label}>
            Tipo de urgencia
          </label>
          <select
            id="urg-tipo"
            className={styles.select}
            value={tipoFilter}
            onChange={(e) => {
              setTipoFilter(e.target.value);
              setLimit(50);
            }}
          >
            <option value="all">Todos los tipos ({urgencias.length})</option>
            <option value="ueh">Urgencia Hospitalaria (UEH)</option>
            <option value="sar">SAR (Alta Resolutividad)</option>
            <option value="sapu">SAPU (Atención Primaria)</option>
            <option value="sur">SUR (Urgencia Rural)</option>
          </select>
        </div>
      </div>

      <div className={styles.summaryBar}>
        <span>
          Mostrando <strong className="mono">{visible.length}</strong> de{" "}
          <strong className="mono">{filtered.length}</strong> servicios de urgencia vigentes
        </span>
        {hasFilters && (
          <button
            type="button"
            className={styles.resetBtn}
            onClick={() => {
              setQuery("");
              setRegionSlug("all");
              setTipoFilter("all");
              setLimit(50);
            }}
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {visible.length === 0 ? (
        <div className={styles.empty}>
          No se encontraron servicios de urgencia con los criterios seleccionados.
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Establecimiento</th>
                <th>Tipo de urgencia</th>
                <th>Comuna / Región</th>
                <th>Dirección</th>
                <th>Contacto y mapa</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((u) => {
                const telHref = u.telefono ? sanitizePhoneHref(u.telefono) : "";
                const mapHref = buildGoogleMapsUrl(
                  u.lat,
                  u.lon,
                  `${u.nombre}, ${u.comunaNombre}, Chile`
                );
                return (
                  <tr key={`${u.id}-${u.comunaSlug}`}>
                    <td>
                      <strong>{u.nombre}</strong>
                      <span className={styles.facilityMeta}>
                        {u.tipo} · {u.sistema || "Sistema de Salud"}
                      </span>
                    </td>
                    <td>
                      <span className="tag tag-urgent">
                        {u.tipoUrgencia || "Urgencia Vigente"}
                      </span>
                      {u.clasificacionSapu && (
                        <span className={styles.facilityMeta}>{u.clasificacionSapu}</span>
                      )}
                    </td>
                    <td>
                      <Link href={`/comuna/${u.comunaSlug}`}>
                        <strong>{u.comunaNombre}</strong>
                      </Link>
                      <span className={styles.facilityMeta}>{u.regionCorto}</span>
                    </td>
                    <td>{u.direccion || "Dirección no informada en DEIS"}</td>
                    <td>
                      <div className={styles.actionLinks}>
                        {telHref ? (
                          <a href={telHref} className="mono">
                            {u.telefono}
                          </a>
                        ) : (
                          <span className="muted">Sin teléfono</span>
                        )}
                        <a
                          href={mapHref}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Ver mapa ↗
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {visible.length < filtered.length && (
        <div className={styles.loadMoreWrap}>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setLimit((prev) => prev + 60)}
          >
            Cargar más servicios de urgencia ({filtered.length - visible.length} restantes)
          </button>
        </div>
      )}
    </div>
  );
}
