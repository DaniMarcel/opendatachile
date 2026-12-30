# Guía de Despliegue y Monetización — Ecosistema OpenDataChile

Esta guía cubre el despliegue en Vercel (compatible con planes **Hobby** y **Pro**), la configuración de variables de entorno, la activación de Google AdSense sin CLS y el envío de sitemaps a Google Search Console para los **4 repositorios independientes** del ecosistema **OpenDataChile**.

---

## 1. Despliegue en 1 Clic en Vercel (4 Repositorios)

Cada portal es 100% autónomo (sin acoplamiento de monorepo) y puede desplegarse con cero variables obligatorias:

| Portal | Rol | Repositorio GitHub | Desplegar en Vercel |
|---|---|---|---|
| **OpenDataChile** | Hub Maestro (346 comunas + MINSAL DEIS + `datos.gob.cl`) | [`DaniMarcel/opendatachile`](https://github.com/DaniMarcel/opendatachile) | [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FDaniMarcel%2Fopendatachile&project-name=opendatachile&repository-name=opendatachile) |
| **IndicadorChile** | UF, UTM, Dólar, IPC y Calculadoras 2027 (Boleta 16%, Sueldo Líquido) | [`DaniMarcel/indicadorchile`](https://github.com/DaniMarcel/indicadorchile) | [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FDaniMarcel%2Findicadorchile&project-name=indicadorchile&repository-name=indicadorchile) |
| **BencinaHoy Chile** | Precios Combustibles CNE + Permiso de Circulación SII (81.700+ vehículos) | [`DaniMarcel/bencinahoy-chile`](https://github.com/DaniMarcel/bencinahoy-chile) | [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FDaniMarcel%2Fbencinahoy-chile&project-name=bencinahoy-chile&repository-name=bencinahoy-chile) |
| **AlertaChile** | Sismos CSN/USGS, Feriados 2027, Clima DMC y Calidad del Aire | [`DaniMarcel/alertachile`](https://github.com/DaniMarcel/alertachile) | [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FDaniMarcel%2Falertachile&project-name=alertachile&repository-name=alertachile) |

> **Nota para Vercel Pro:** `vercel.json` omite intencionalmente la clave `regions` para mantener compatibilidad inmediata con cuentas **Hobby**. Si utilizas **Vercel Pro**, puedes seleccionar la región `gru1` (São Paulo, Brasil) desde **Project Settings → Functions → Function Region** para reducir la latencia desde Chile.

---

## 2. Despliegue Automatizado por CLI (Opcional)

Si tienes los 4 repositorios clonados en una carpeta padre y cuentas con un `VERCEL_TOKEN`:

```bash
export VERCEL_TOKEN="tu_token_de_vercel"
./scripts/deploy-vercel.sh
```

El script despliega cada repositorio presente mediante `npx --yes vercel --prod --yes --token "$VERCEL_TOKEN"`.

---

## 3. Tabla de Variables de Entorno

Todas las variables son **opcionales** al momento del primer despliegue. En Vercel, `NEXT_PUBLIC_SITE_URL` se resuelve automáticamente desde `VERCEL_PROJECT_PRODUCTION_URL` si no la defines manualmente.

| Variable | Aplica a | Obligatoria | Ejemplo | Descripción |
|---|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Todos | No | `https://opendatachile.cl` | URL canónica para metadatos, `sitemap.xml`, `robots.txt` y `llms.txt`. |
| `NEXT_PUBLIC_ADSENSE_ID` | Todos | No | `ca-pub-1234567890123456` | Si está vacía, los `AdSlot` retornan `null` (CLS=0 y sin scripts). Al configurarla se activan automáticamente `adsbygoogle.js`, `/ads.txt` y los espacios reservados. |
| `NEXT_PUBLIC_GA_ID` | Todos | No | `G-XXXXXXXXXX` | ID opcional de Google Analytics 4 (con `anonymize_ip: true`). |
| `NEXT_PUBLIC_PORTAL_INDICADORES_URL` | `opendatachile` | No | `https://indicadorchile.vercel.app` | URL pública del portal hermano IndicadorChile. |
| `NEXT_PUBLIC_PORTAL_BENCINA_URL` | `opendatachile` | No | `https://bencinahoy-chile.vercel.app` | URL pública del portal hermano BencinaHoy Chile (usada en enlaces `/comuna/[slug]`). |
| `NEXT_PUBLIC_PORTAL_ALERTA_URL` | `opendatachile` | No | `https://alertachile.vercel.app` | URL pública del portal hermano AlertaChile (usada en enlaces `/comuna/[slug]`). |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Todos | No | `contacto@opendatachile.cl` | Correo mostrado en `/contacto` y `/privacidad`. |

---

## 4. Guía de Activación de Google AdSense (Pre-Aprobación y Producción)

### Checklist previo a solicitar revisión en AdSense
Verifica que cada dominio o subdominio desplegado responde HTTP 200 en:
- [ ] `/acerca` (misión editorial e independencia del Gobierno de Chile)
- [ ] `/contacto` (correo de contacto y canal de correcciones)
- [ ] `/privacidad` (Ley 19.628 + estándares Ley 21.719 + cookies AdSense + Consent Mode v2)
- [ ] `/terminos` (aviso referencial sin asesoría médica ni tributaria)
- [ ] `/fuentes` (atribución verificable a APIs oficiales)
- [ ] Aviso de no afiliación gubernamental visible en el pie de página.
- [ ] Cero anuncios en `/privacidad`, `/terminos` y `/contacto`.

### Activación con una sola variable
1. En el dashboard de **Vercel → Project Settings → Environment Variables**, agrega:
   ```text
   NEXT_PUBLIC_ADSENSE_ID = ca-pub-XXXXXXXXXXXXXXXX
   ```
2. Ejecuta un **Redeploy** en producción.
3. Verifica que `https://<tu-dominio>/ads.txt` responda:
   ```text
   google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0
   ```
4. Confirma en PageSpeed Insights que los bloques `<aside aria-label="Publicidad">` mantienen **CLS = 0.00** gracias a las alturas reservadas en `AdSlot.module.css`.
5. En tu cuenta de AdSense, habilita el mensaje de consentimiento europeo (CMP de Google) para complementar el bloque `gtag('consent', 'default', ...)` de Consent Mode v2 ya incluido en `layout.tsx`.

---

## 5. Checklist de Google Search Console y GEO (Motores IA)

Ejecuta estos pasos para cada uno de los 4 portales tras asignar su dominio:

1. **Verificación de propiedad:** Agrega la propiedad de dominio (DNS TXT) en [Google Search Console](https://search.google.com/search-console).
2. **Envío de Sitemaps:**
   - `https://<dominio-opendatachile>/sitemap.xml` (~372 URLs: 16 regiones + 346 comunas + páginas núcleo)
   - `https://<dominio-indicadorchile>/sitemap.xml`
   - `https://<dominio-bencinahoy>/sitemap.xml`
   - `https://<dominio-alertachile>/sitemap.xml`
3. **Verificación de rastreadores SEO y GEO:**
   - Comprueba `/robots.txt`: debe permitir explícitamente `Googlebot`, `OAI-SearchBot`, `GPTBot`, `PerplexityBot`, `ClaudeBot` y `Applebot`.
   - Comprueba `/llms.txt` y `/llms-full.txt`: deben responder HTTP 200 en `text/plain; charset=utf-8` con marcas temporales ISO-8601.
   - Comprueba `/api/v1/comunas` y `/api/v1/urgencias`: deben responder JSON válido con cabecera `Access-Control-Allow-Origin: *`.
4. **Inspección de URLs prioritarias:** Solicita indexación manual en Search Console para `/`, `/regiones`, `/comunas`, `/urgencias`, `/datasets` y 3–5 comunas de alto volumen (`/comuna/santiago`, `/comuna/puente-alto`, `/comuna/concepcion`, `/comuna/vina-del-mar`, `/comuna/temuco`).

---

## 6. Actualización de Snapshots Verificados

Si deseas refrescar los respaldos locales en `src/lib/data/snapshots/` con los últimos cortes de MINSAL DEIS, `mindicador.cl`, Boostr y `datos.gob.cl`:

```bash
pnpm run snapshot:update
pnpm typecheck
pnpm build
```
