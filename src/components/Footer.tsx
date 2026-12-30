import Link from "next/link";
import { getSisterPortals, SITE_CONFIG } from "@/lib/config/site";
import styles from "./Footer.module.css";

export function Footer() {
  const sisterPortals = getSisterPortals();

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.grid}`}>
        <div>
          <p className={styles.brandTitle}>OpenDataChile</p>
          <p className={styles.lead}>
            Portal maestro independiente de datos abiertos públicos de Chile: territorio
            CUT (16 regiones y 346 comunas), Red Nacional de Salud y Urgencias MINSAL DEIS
            y catálogo oficial datos.gob.cl.
          </p>
          <ul className={styles.list}>
            <li>
              <a
                href={SITE_CONFIG.githubRepoUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Código abierto en GitHub ↗
              </a>
            </li>
            <li>
              <Link href="/llms.txt">Índice para IA (/llms.txt)</Link>
            </li>
            <li>
              <Link href="/api/v1/comunas">API Pública JSON (/api/v1/comunas)</Link>
            </li>
          </ul>
        </div>

        <div>
          <p className={styles.heading}>Portales del Ecosistema</p>
          <ul className={styles.list}>
            {sisterPortals.map((portal) => (
              <li key={portal.id}>
                <a href={portal.url} target="_blank" rel="noopener noreferrer">
                  {portal.name} ↗
                </a>
              </li>
            ))}
            <li>
              <Link href="/urgencias">Red de Urgencias 24h (DEIS)</Link>
            </li>
            <li>
              <Link href="/datasets">Catálogo datos.gob.cl</Link>
            </li>
          </ul>
        </div>

        <div>
          <p className={styles.heading}>Territorio de Chile</p>
          <ul className={styles.list}>
            <li>
              <Link href="/regiones">16 Regiones de Chile</Link>
            </li>
            <li>
              <Link href="/comunas">Directorio 346 Comunas</Link>
            </li>
            <li>
              <Link href="/region/metropolitana">Región Metropolitana</Link>
            </li>
            <li>
              <Link href="/region/valparaiso">Región de Valparaíso</Link>
            </li>
            <li>
              <Link href="/region/biobio">Región del Biobío</Link>
            </li>
            <li>
              <Link href="/region/araucania">Región de La Araucanía</Link>
            </li>
          </ul>
        </div>

        <div>
          <p className={styles.heading}>Transparencia y Legal</p>
          <ul className={styles.list}>
            <li>
              <Link href="/acerca">Acerca de OpenDataChile</Link>
            </li>
            <li>
              <Link href="/fuentes">Fuentes Oficiales y Metodología</Link>
            </li>
            <li>
              <Link href="/contacto">Contacto y Correcciones</Link>
            </li>
            <li>
              <Link href="/privacidad">Política de Privacidad</Link>
            </li>
            <li>
              <Link href="/terminos">Términos de Uso</Link>
            </li>
            <li>
              <Link href="/sitemap.xml">Mapa del Sitio (XML)</Link>
            </li>
          </ul>
        </div>
      </div>

      <div className={styles.bottom}>
        <div className={`container ${styles.bottomInner}`}>
          <p className={styles.disclaimer}>{SITE_CONFIG.disclaimer}</p>
          <span>© {new Date().getFullYear()} OpenDataChile</span>
        </div>
      </div>
    </footer>
  );
}
