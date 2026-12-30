"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import styles from "./Explorer.module.css";

export interface ComunaDirectoryItem {
  code: string;
  slug: string;
  nombre: string;
  provincia: string;
  regionSlug: string;
  regionCorto: string;
  poblacion: number;
  centrosVigentes: number;
  urgencias: number;
}

export interface RegionOption {
  slug: string;
  corto: string;
}

interface ComunaDirectoryProps {
  comunas: ComunaDirectoryItem[];
  regiones: RegionOption[];
  initialQuery?: string;
  initialLimit?: number;
}

function normalizeSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function ComunaDirectory({
  comunas,
  regiones,
  initialQuery = "",
  initialLimit = 40,
}: ComunaDirectoryProps) {
  const [query, setQuery] = useState(initialQuery);
  const [regionSlug, setRegionSlug] = useState("all");
  const [sortBy, setSortBy] = useState<"poblacion" | "urgencias" | "nombre">("poblacion");
  const [limit, setLimit] = useState(initialLimit);

  const filtered = useMemo(() => {
    const q = normalizeSearch(query);
    const list = comunas.filter((c) => {
      if (regionSlug !== "all" && c.regionSlug !== regionSlug) return false;
      if (!q) return true;
      return (
        normalizeSearch(c.nombre).includes(q) ||
        normalizeSearch(c.provincia).includes(q) ||
        normalizeSearch(c.regionCorto).includes(q) ||
        c.code.includes(q)
      );
    });

    const sorted = [...list];
    if (sortBy === "poblacion") {
      sorted.sort((a, b) => b.poblacion - a.poblacion);
    } else if (sortBy === "urgencias") {
      sorted.sort((a, b) => b.urgencias - a.urgencias || b.poblacion - a.poblacion);
    } else {
      sorted.sort((a, b) => a.nombre.localeCompare(b.nombre, "es-CL"));
    }
    return sorted;
  }, [comunas, query, regionSlug, sortBy]);

  const visible = filtered.slice(0, limit);
  const hasFilters = query.trim().length > 0 || regionSlug !== "all";

  return (
    <div>
      <div className={styles.controls}>
        <div className={styles.field}>
          <label htmlFor="comuna-search" className={styles.label}>
            Buscar comuna, provincia o código CUT
          </label>
          <input
            id="comuna-search"
            type="search"
            className={styles.input}
            placeholder="Ej.: Puente Alto, Concepción, Valdivia, 13101..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(initialLimit);
            }}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="comuna-region" className={styles.label}>
            Región
          </label>
          <select
            id="comuna-region"
            className={styles.select}
            value={regionSlug}
            onChange={(e) => {
              setRegionSlug(e.target.value);
              setLimit(initialLimit);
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
          <label htmlFor="comuna-sort" className={styles.label}>
            Ordenar por
          </label>
          <select
            id="comuna-sort"
            className={styles.select}
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as "poblacion" | "urgencias" | "nombre")
            }
          >
            <option value="poblacion">Mayor población</option>
            <option value="urgencias">Más urgencias DEIS</option>
            <option value="nombre">Orden alfabético (A–Z)</option>
          </select>
        </div>
      </div>

      <div className={styles.summaryBar}>
        <span>
          Mostrando <strong className="mono">{visible.length}</strong> de{" "}
          <strong className="mono">{filtered.length}</strong> comunas encontradas (total nacional:{" "}
          <span className="mono">{comunas.length}</span>)
        </span>
        {hasFilters && (
          <button
            type="button"
            className={styles.resetBtn}
            onClick={() => {
              setQuery("");
              setRegionSlug("all");
              setLimit(initialLimit);
            }}
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {visible.length === 0 ? (
        <div className={styles.empty}>
          No se encontraron comunas que coincidan con “{query}”. Prueba con otro nombre o
          selecciona todas las regiones.
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Comuna</th>
                <th>Región</th>
                <th>Provincia</th>
                <th className="num-col">Código CUT</th>
                <th className="num-col">Población est.</th>
                <th className="num-col">Centros DEIS</th>
                <th className="num-col">Urgencias</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((c) => (
                <tr key={c.slug}>
                  <td>
                    <Link href={`/comuna/${c.slug}`}>
                      <strong>{c.nombre}</strong>
                    </Link>
                  </td>
                  <td>
                    <Link href={`/region/${c.regionSlug}`}>{c.regionCorto}</Link>
                  </td>
                  <td>{c.provincia}</td>
                  <td className="num-col">{c.code}</td>
                  <td className="num-col">
                    {c.poblacion.toLocaleString("es-CL")}
                  </td>
                  <td className="num-col">{c.centrosVigentes}</td>
                  <td className="num-col">
                    {c.urgencias > 0 ? (
                      <span className="tag tag-urgent">{c.urgencias}</span>
                    ) : (
                      <span className="muted">0</span>
                    )}
                  </td>
                </tr>
              ))}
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
            Mostrar más comunas ({filtered.length - visible.length} restantes)
          </button>
        </div>
      )}
    </div>
  );
}
