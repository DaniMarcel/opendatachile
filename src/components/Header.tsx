import Link from "next/link";
import { getSisterPortals } from "@/lib/config/site";
import styles from "./Header.module.css";

export function Header() {
  const sisterPortals = getSisterPortals();

  return (
    <header className={styles.header}>
      <div className={styles.topbar}>
        <div className={`container ${styles.topbarInner}`}>
          <span>Ecosistema Cívico Independiente · Datos Abiertos de Chile</span>
          <div className={styles.topbarLinks} aria-label="Portales del ecosistema">
            {sisterPortals.map((portal) => (
              <a
                key={portal.id}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {portal.name} ↗
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className={`container ${styles.mainInner}`}>
        <Link href="/" className={styles.brand}>
          <span className={styles.crest} aria-hidden="true">
            OD
          </span>
          <span className={styles.brandText}>
            <span className={styles.brandName}>OpenDataChile</span>
            <span className={styles.brandSub}>
              16 Regiones · 346 Comunas · Salud DEIS · datos.gob.cl
            </span>
          </span>
        </Link>

        <nav className={styles.nav} aria-label="Navegación principal">
          <Link href="/regiones" className={styles.navLink}>
            Regiones
          </Link>
          <Link href="/comunas" className={styles.navLink}>
            346 Comunas
          </Link>
          <Link href="/urgencias" className={`${styles.navLink} ${styles.navLinkUrgent}`}>
            Urgencias 24h
          </Link>
          <Link href="/datasets" className={styles.navLink}>
            Datasets
          </Link>
          <Link href="/fuentes" className={styles.navLink}>
            Fuentes
          </Link>
        </nav>
      </div>
    </header>
  );
}
