import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SITE_CONFIG } from "@/lib/config/site";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Términos de Uso y Aviso de Responsabilidad — OpenDataChile",
  description:
    "Condiciones de uso informativo de OpenDataChile, licencias de datos abiertos públicos de Chile y exención de responsabilidad médica, financiera o legal.",
  path: "/terminos",
});

export default function TerminosPage() {
  return (
    <div className="container prose">
      <Breadcrumbs
        items={[
          { name: "Inicio", path: "/" },
          { name: "Términos de Uso", path: "/terminos" },
        ]}
      />

      <span className="section-kicker">Condiciones de Uso</span>
      <h1>Términos de Uso</h1>

      <p className="lead-capsule">
        El acceso y uso de <strong>OpenDataChile</strong> implica la aceptación de estos términos.
        La información publicada tiene carácter exclusivamente informativo y referencial, basada
        en conjuntos de datos abiertos de organismos públicos de Chile.
      </p>

      <p className="muted small">Última actualización: 30 de diciembre de 2026.</p>

      <h2>1. Naturaleza independiente del portal</h2>
      <p>{SITE_CONFIG.disclaimer}</p>

      <h2>2. Carácter referencial — Sin asesoría médica, financiera ni legal</h2>
      <ul>
        <li>
          <strong>Red de Salud y Urgencias (MINSAL DEIS):</strong> El directorio de hospitales,
          SAR, SAPU, SUR y CESFAM es únicamente informativo. Los horarios de atención, dotación y
          disponibilidad real pueden variar por contingencias locales. Este sitio no entrega
          consejos médicos ni diagnósticos. Ante una emergencia vital llama al{" "}
          <strong>SAMU 131</strong> o a <strong>Salud Responde 600 360 7777</strong>.
        </li>
        <li>
          <strong>Indicadores económicos y feriados:</strong> Los valores de UF, UTM, Dólar y
          calendario de feriados se muestran con fines informativos. Para efectos legales,
          tributarios o contractuales verifica siempre el Diario Oficial, el Banco Central de Chile
          y el Servicio de Impuestos Internos (SII).
        </li>
      </ul>

      <h2>3. Propiedad intelectual y licencias de datos abiertos</h2>
      <p>
        Los conjuntos de datos subyacentes pertenecen a sus respectivas instituciones públicas y
        se reutilizan conforme a la Licencia de Datos Abiertos de Chile y Creative Commons
        Atribución (CC-BY) según corresponda. El código fuente del portal se encuentra disponible
        en{" "}
        <a href={SITE_CONFIG.githubRepoUrl} target="_blank" rel="noopener noreferrer">
          GitHub ↗
        </a>
        .
      </p>

      <h2>4. Limitación de responsabilidad</h2>
      <p>
        Aunque aplicamos validaciones automáticas y respaldos verificados para asegurar la
        continuidad del servicio, OpenDataChile no garantiza la ausencia total de interrupciones ni
        se hace responsable por decisiones adoptadas exclusivamente a partir de la información
        visualizada sin verificación ante la fuente oficial.
      </p>

      <p>
        Consulta nuestras <Link href="/fuentes">fuentes oficiales</Link> y{" "}
        <Link href="/privacidad">Política de Privacidad</Link>.
      </p>
    </div>
  );
}
