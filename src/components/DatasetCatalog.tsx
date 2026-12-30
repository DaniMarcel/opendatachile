"use client";

import { useMemo, useState } from "react";
import type { DatasetItem } from "@/lib/data/types";
import { formatDateShort } from "@/lib/format";
import styles from "./Explorer.module.css";

interface DatasetCatalogProps {
  datasets: DatasetItem[];
  totalCatalogCount: number;
}

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function DatasetCatalog({ datasets, totalCatalogCount }: DatasetCatalogProps) {
  const [query, setQuery] = useState("");
  const [orgFilter, setOrgFilter] = useState("all");
  const [formatFilter, setFormatFilter] = useState("all");

  const organizations = useMemo(() => {
    const map = new Map<string, string>();
    for (const d of datasets) {
      map.set(d.organizationSlug, d.organization);
    }
    return [...map.entries()].sort((a, b) => a[1].localeCompare(b[1], "es-CL"));
  }, [datasets]);

  const formats = useMemo(() => {
    const set = new Set<string>();
    for (const d of datasets) {
      for (const f of d.formats) set.add(f);
    }
    return [...set].sort();
  }, [datasets]);

  const filtered = useMemo(() => {
    const q = normalize(query);
    return datasets.filter((d) => {
      if (orgFilter !== "all" && d.organizationSlug !== orgFilter) return false;
      if (formatFilter !== "all" && !d.formats.includes(formatFilter)) return false;
      if (!q) return true;
      return (
        normalize(d.title).includes(q) ||
        normalize(d.organization).includes(q) ||
        normalize(d.notes).includes(q) ||
        d.tags.some((t) => normalize(t).includes(q))
      );
    });
  }, [datasets, query, orgFilter, formatFilter]);

  const hasFilters = query.trim().length > 0 || orgFilter !== "all" || formatFilter !== "all";

  return (
    <div>
      <div className={styles.controls}>
        <div className={styles.field}>
          <label htmlFor="ds-search" className={styles.label}>
            Buscar dataset, organismo o etiqueta
          </label>
          <input
            id="ds-search"
            type="search"
            className={styles.input}
            placeholder="Ej.: presupuesto, salud, educación, municipal..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="ds-org" className={styles.label}>
            Institución publicadora
          </label>
          <select
            id="ds-org"
            className={styles.select}
            value={orgFilter}
            onChange={(e) => setOrgFilter(e.target.value)}
          >
            <option value="all">Todas las instituciones</option>
            {organizations.map(([slug, title]) => (
              <option key={slug} value={slug}>
                {title}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="ds-fmt" className={styles.label}>
            Formato
          </label>
          <select
            id="ds-fmt"
            className={styles.select}
            value={formatFilter}
            onChange={(e) => setFormatFilter(e.target.value)}
          >
            <option value="all">Todos los formatos</option>
            {formats.map((fmt) => (
              <option key={fmt} value={fmt}>
                {fmt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.summaryBar}>
        <span>
          Mostrando <strong className="mono">{filtered.length}</strong> de los{" "}
          <strong className="mono">{datasets.length}</strong> conjuntos más recientes del catálogo
          oficial (<strong className="mono">{totalCatalogCount.toLocaleString("es-CL")}</strong>{" "}
          datasets totales en datos.gob.cl)
        </span>
        {hasFilters && (
          <button
            type="button"
            className={styles.resetBtn}
            onClick={() => {
              setQuery("");
              setOrgFilter("all");
              setFormatFilter("all");
            }}
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className={styles.empty}>
          No se encontraron datasets recientes con ese filtro. Puedes explorar el catálogo
          completo directamente en{" "}
          <a href="https://datos.gob.cl/dataset" target="_blank" rel="noopener noreferrer">
            datos.gob.cl ↗
          </a>
          .
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Conjunto de datos</th>
                <th>Institución</th>
                <th>Formatos</th>
                <th className="num-col">Recursos</th>
                <th>Actualizado</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((d) => (
                <tr key={d.id}>
                  <td>
                    <a href={d.url} target="_blank" rel="noopener noreferrer">
                      <strong>{d.title} ↗</strong>
                    </a>
                    <span className={styles.facilityMeta}>{d.notes}</span>
                    {d.tags.length > 0 && (
                      <div className={styles.tagsRow}>
                        {d.tags.map((tag) => (
                          <span key={tag} className="tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td>{d.organization}</td>
                  <td>
                    <div className={styles.tagsRow}>
                      {(d.formats.length ? d.formats : ["WEB"]).map((fmt) => (
                        <span key={fmt} className="tag tag-navy">
                          {fmt}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="num-col">{d.numResources}</td>
                  <td className="mono">{formatDateShort(d.metadataModified)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
