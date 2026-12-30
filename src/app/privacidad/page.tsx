import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getContactEmail } from "@/lib/config/site";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Política de Privacidad y Cookies (Ley 19.628 y Ley 21.719) — OpenDataChile",
  description:
    "Política de privacidad de OpenDataChile conforme a la Ley 19.628 y estándares de la Ley 21.719 de Protección de Datos Personales en Chile, Google AdSense y Consent Mode v2.",
  path: "/privacidad",
});

export default function PrivacidadPage() {
  const email = getContactEmail();

  return (
    <div className="container prose">
      <Breadcrumbs
        items={[
          { name: "Inicio", path: "/" },
          { name: "Política de Privacidad", path: "/privacidad" },
        ]}
      />

      <span className="section-kicker">Cumplimiento Legal en Chile</span>
      <h1>Política de Privacidad y Cookies</h1>

      <p className="lead-capsule">
        En <strong>OpenDataChile</strong> respetamos tu privacidad. Este portal es de consulta
        abierta, no requiere registro de usuarios ni recopila datos sensibles. Esta política se
        ajusta a la <strong>Ley N.º 19.628</strong> sobre Protección de la Vida Privada y adopta
        de manera proactiva los estándares de transparencia y derechos de la{" "}
        <strong>Ley N.º 21.719</strong> (Ley de Protección de Datos Personales de Chile).
      </p>

      <p className="muted small">Última actualización: 30 de diciembre de 2026.</p>

      <h2>1. Información que procesamos</h2>
      <p>
        OpenDataChile no solicita nombres, RUT, contraseñas ni información médica o financiera de
        sus visitantes. Los datos técnicos mínimos procesados al navegar corresponden a registros
        estándar de servidor (dirección IP truncada o anonimizada, agente de usuario, página
        solicitada y código de respuesta) necesarios para la seguridad, prevención de abuso y
        estabilidad del servicio.
      </p>

      <h2>2. Publicidad (Google AdSense) y Cookies</h2>
      <p>
        Cuando la monetización publicitaria está activa, utilizamos{" "}
        <strong>Google AdSense</strong> para financiar la operación gratuita del portal. Proveedores
        externos, incluido Google, pueden utilizar cookies o identificadores similares para mostrar
        anuncios basados en visitas previas a este u otros sitios web.
      </p>
      <ul>
        <li>
          Los usuarios pueden inhabilitar la publicidad personalizada desde{" "}
          <a
            href="https://adssettings.google.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Configuración de anuncios de Google ↗
          </a>{" "}
          o mediante las herramientas de su navegador.
        </li>
        <li>
          OpenDataChile implementa <strong>Google Consent Mode v2</strong> con configuración por
          defecto respetuosa de la privacidad para jurisdicciones con consentimiento previo (EEE,
          Reino Unido y Suiza) y arquitectura preparada para la entrada en vigencia plena de la
          Agencia de Protección de Datos Personales bajo la Ley 21.719.
        </li>
      </ul>

      <h2>3. Analítica web</h2>
      <p>
        En caso de habilitarse Google Analytics 4, se configura con anonimización de direcciones IP
        y sin vinculación a identidades personales, únicamente con fines agregados para medir el
        rendimiento de las páginas y priorizar conjuntos de datos de mayor utilidad ciudadana.
      </p>

      <h2>4. Enlaces a sitios externos</h2>
      <p>
        OpenDataChile enlaza a fuentes oficiales del Estado de Chile (como <code>datos.gob.cl</code>,
        MINSAL, Banco Central) y a portales hermanos del ecosistema. Cada sitio externo opera bajo
        sus propias políticas de privacidad.
      </p>

      <h2>5. Derechos de los titulares (ARCO / ARCO-POL)</h2>
      <p>
        Conforme a la Ley 19.628 y la Ley 21.719, toda persona tiene derecho a solicitar acceso,
        rectificación, supresión, oposición o portabilidad respecto de cualquier dato personal que
        nos haya enviado voluntariamente por correo electrónico. Para ejercer estos derechos,
        escríbenos a{" "}
        <a href={`mailto:${email}`} className="mono">
          {email}
        </a>{" "}
        o revisa nuestra <Link href="/contacto">página de contacto</Link>.
      </p>
    </div>
  );
}
