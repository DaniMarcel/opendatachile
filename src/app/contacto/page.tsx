import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getContactEmail, SITE_CONFIG } from "@/lib/config/site";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Contacto y Reporte de Correcciones — OpenDataChile",
  description:
    "Canales oficiales de contacto editorial de OpenDataChile para reportar discrepancias en datos abiertos, proponer datasets públicos o consultas sobre privacidad.",
  path: "/contacto",
});

export default function ContactoPage() {
  const email = getContactEmail();

  return (
    <div className="container prose">
      <Breadcrumbs
        items={[
          { name: "Inicio", path: "/" },
          { name: "Contacto", path: "/contacto" },
        ]}
      />

      <span className="section-kicker">Atención Editorial y Datos Abiertos</span>
      <h1>Contacto y Correcciones</h1>

      <p className="lead-capsule">
        OpenDataChile recibe reportes de correcciones territoriales, sugerencias de nuevos
        datasets públicos de Chile y solicitudes relacionadas con derechos de privacidad a través
        de nuestros canales abiertos.
      </p>

      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <h2>Canales directos</h2>
        <ul>
          <li>
            <strong>Correo editorial y privacidad:</strong>{" "}
            <a href={`mailto:${email}`} className="mono">
              {email}
            </a>
          </li>
          <li>
            <strong>Incidencias técnicas y datos abiertos (GitHub Issues):</strong>{" "}
            <a
              href={`${SITE_CONFIG.githubRepoUrl}/issues`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {SITE_CONFIG.githubRepoUrl}/issues ↗
            </a>
          </li>
        </ul>
      </div>

      <h2>Cómo reportar una corrección de un establecimiento de salud</h2>
      <p>
        Los registros de Hospitales, SAR, SAPU, SUR y CESFAM publicados en OpenDataChile se
        sincronizan automáticamente con el catastro oficial del Departamento de Estadísticas e
        Información de Salud (DEIS) del MINSAL en{" "}
        <a
          href="https://datos.gob.cl/dataset/establecimientos-de-salud-vigentes"
          target="_blank"
          rel="noopener noreferrer"
        >
          datos.gob.cl ↗
        </a>
        . Si detectas una dirección o teléfono desactualizado:
      </p>
      <ol>
        <li>Indícanos la URL exacta de la comuna o el código del establecimiento.</li>
        <li>Verificaremos si el cambio ya figura en el CSV diario del MINSAL DEIS.</li>
        <li>
          Si la discrepancia proviene del registro oficial, te orientaremos para notificarla al
          establecimiento o Servicio de Salud correspondiente.
        </li>
      </ol>

      <h2>Aviso importante</h2>
      <p>
        OpenDataChile <strong>no atiende urgencias médicas ni trámites estatales</strong>. Ante una
        emergencia vital en Chile, llama directamente al <strong>SAMU 131</strong> o a{" "}
        <strong>Salud Responde 600 360 7777</strong>. Consulta también nuestra{" "}
        <Link href="/privacidad">Política de Privacidad</Link> y{" "}
        <Link href="/terminos">Términos de Uso</Link>.
      </p>
    </div>
  );
}
