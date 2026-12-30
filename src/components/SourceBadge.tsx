import type { DataMeta } from "@/lib/data/types";
import { formatDateShort } from "@/lib/format";
import styles from "./SourceBadge.module.css";

interface SourceBadgeProps {
  meta: DataMeta;
  label?: string;
}

export function SourceBadge({ meta, label }: SourceBadgeProps) {
  return (
    <div className={styles.badge}>
      <span
        className={`${styles.status} ${meta.isFallback ? styles.snapshot : styles.live}`}
      >
        {meta.isFallback ? "Respaldo verificado" : "En vivo"}
      </span>
      <span>
        {label ? `${label}: ` : "Fuente oficial: "}
        <a
          href={meta.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.sourceLink}
        >
          {meta.sourceName} ↗
        </a>
      </span>
      <time dateTime={meta.fetchedAt} className={styles.time}>
        Actualizado: {formatDateShort(meta.fetchedAt)}
      </time>
    </div>
  );
}
