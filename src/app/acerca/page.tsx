import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getPortfolioPortals, SITE_CONFIG } from "@/lib/config/site";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Acerca de OpenDataChile — Misión Editorial y Datos Abiertos",
  description:
    "Conoce la misión editorial independiente de OpenDataChile, su arquitectura de datos públicos abiertos de Chile y los portales especializados del ecosistema.",
  path: "/acerca",
});

export default function AcercaPage() {
  const portals = getPortfolioPortals();

  return (
    <div className="container prose">
      <Breadcrumbs
        items={[
          { name: "Inicio", path: "/" },
          { name: "Acerca de OpenDataChile", path: "/acerca" },
        ]}
      />

      <span className="section-kicker">Transparencia Editorial</span>
      <h1>Acerca de OpenDataChile</h1>

      <p className="lead-capsule">
        <strong>OpenDataChile</strong> es una iniciativa cívica independiente y de código abierto
        dedicada a organizar, estructurar y acercar a la ciudadanía los conjuntos de datos
        públicos oficiales publicados por instituciones del Estado de Chile.
      </p>

      <h2>Independencia institucional</h2>
      <p>
        {SITE_CONFIG.disclaimer} Nuestro objetivo es mejorar la accesibilidad, velocidad de carga
        móvil, trazabilidad y reutilización de información pública de alto valor cotidiano —como
        la división político-administrativa (16 regiones y 346 comunas), la red de urgencias
        MINSAL DEIS y el catálogo oficial de <code>datos.gob.cl</code>— respetando siempre la
        atribución directa a cada organismo emisor.
      </p>

      <h2>Metodología de actualización y verificación</h2>
      <p>
        Cada consulta en OpenDataChile opera bajo un esquema de resiliencia en tres niveles:
        consulta directa a APIs públicas oficiales con revalidación periódica (ISR), validación de
        esquema en tiempo de ejecución para descartar respuestas incompletas y respaldo mediante
        instantáneas verificadas (<em>snapshots</em>). Cada bloque de datos indica su fuente
        exacta, enlace oficial y fecha de actualización.
      </p>

      <h2>Ecosistema de portales OpenDataChile</h2>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Portal</th>
              <th>Enfoque</th>
              <th>Repositorio</th>
            </tr>
          </thead>
          <tbody>
            {portals.map((p) => (
              <tr key={p.id}>
                <td>
                  <a href={p.url} target="_blank" rel="noopener noreferrer">
                    <strong>{p.name} ↗</strong>
                  </a>
                </td>
                <td>{p.tagline}</td>
                <td className="mono">
                  <a href={p.githubUrl} target="_blank" rel="noopener noreferrer">
                    {p.repo} ↗
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Financiamiento y sostenibilidad</h2>
      <p>
        Para sostener la infraestructura de servidores y mantenimiento continuo sin cobrar a los
        usuarios, el sitio puede mostrar anuncios contextuales mediante Google AdSense claramente
        etiquetados como “Publicidad” y separados del contenido informativo. La publicidad nunca
        altera los datos oficiales ni su orden de presentación.
      </p>

      <p>
        Si detectas un error en un dato o deseas proponer una nueva fuente pública, visita nuestra{" "}
        <Link href="/contacto">página de contacto</Link> o revisa el registro completo de{" "}
        <Link href="/fuentes">fuentes oficiales</Link>.
      </p>
    </div>
  );
}
