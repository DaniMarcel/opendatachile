# OpenDataChile

**Portal Maestro de Datos Abiertos de Chile** — Espina Territorial Oficial CUT (16 regiones y 346 comunas), Red Nacional de Salud y Urgencias MINSAL DEIS (5.449 centros vigentes y 784 servicios de urgencia) y Catálogo Oficial `datos.gob.cl`.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FDaniMarcel%2Fopendatachile&project-name=opendatachile&repository-name=opendatachile)

---

## Ecosistema de Portales OpenDataChile

OpenDataChile actúa como portal maestro y espina territorial de un ecosistema de **4 repositorios independientes** listos para despliegue individual en Vercel:

| Portal | Descripción | Repositorio |
|---|---|---|
| **OpenDataChile** *(este repo)* | 16 regiones, 346 comunas, Red de Urgencias MINSAL DEIS y catálogo `datos.gob.cl` | [`DaniMarcel/opendatachile`](https://github.com/DaniMarcel/opendatachile) |
| **IndicadorChile** | UF, UTM, Dólar, Euro, IPC y Calculadoras 2027 (Boleta 16%, Sueldo Líquido, Finiquito) | [`DaniMarcel/indicadorchile`](https://github.com/DaniMarcel/indicadorchile) |
| **BencinaHoy Chile** | Precios de bencina CNE en 1.821 estaciones y Permiso de Circulación SII (81.709 vehículos) | [`DaniMarcel/bencinahoy-chile`](https://github.com/DaniMarcel/bencinahoy-chile) |
| **AlertaChile** | Sismos CSN/USGS, Feriados 2027, Clima DMC y Calidad del Aire por comuna | [`DaniMarcel/alertachile`](https://github.com/DaniMarcel/alertachile) |

El registro estructurado del portafolio se encuentra en [`registry/portals.json`](./registry/portals.json) y la guía completa de despliegue en [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md).

---

## Arquitectura y Stack

- **Framework:** Next.js `15.5.31` (App Router), React `19`, TypeScript `5.8`, `pnpm`.
- **Estilos:** **CSS Vanilla puro** (`src/styles/tokens.css`, `src/styles/base.css`, CSS Modules) con estética **Civic Editorial** (Azul Andino `#0F2537`, Papel Cálido `#FAF9F6`, Cobre Terracota `#C84B31`, tipografías `Source Serif 4` + `Plus Jakarta Sans` + `JetBrains Mono`).
- **Resiliencia de datos en 3 niveles (`fetchWithFallback`):**
  1. Consulta en vivo con ISR (`revalidate`), timeout de 5 segundos, 1 reintento automático y validación de esquema en tiempo de ejecución.
  2. Caché ISR en producción (Vercel).
  3. Respaldos JSON verificados en `src/lib/data/snapshots/` que garantizan que `pnpm build` nunca falle aunque una API estatal esté temporalmente caída.
- **SEO, GEO y AdSense:**
  - Pre-renderizado estático de las 16 regiones y las 60 comunas más pobladas (`generateStaticParams`) + generación bajo demanda con ISR (`dynamicParams = true`, `revalidate = 86400`) para las 346 comunas.
  - `sitemap.xml` completo (~372 URLs), `robots.txt` abierto a Googlebot, OAI-SearchBot, GPTBot, PerplexityBot y ClaudeBot, `opengraph-image.tsx` dinámico, `/llms.txt`, `/llms-full.txt` y `/ads.txt`.
  - JSON-LD (`Organization`, `WebSite`, `DataCatalog`, `Dataset`, `BreadcrumbList`, `FAQPage`, `ItemList`).
  - `AdSlot.tsx` con reserva estricta de altura (CLS=0) y oculto limpiamente (`null`) cuando `NEXT_PUBLIC_ADSENSE_ID` no está definido + Consent Mode v2 por defecto en `layout.tsx`.

---

## Fuentes Oficiales Verificadas

1. **MINSAL DEIS — Establecimientos de Salud Vigentes:** Dataset diario en `datos.gob.cl` (5.449 centros vigentes, 784 urgencias SAPU/SAR/SUR/Hospitales UEH).
2. **Catálogo Oficial `datos.gob.cl` (CKAN):** Más de 3.182 conjuntos de datos abiertos del Estado de Chile.
3. **División Político-Administrativa CUT (346 Comunas y 16 Regiones):** Código Único Territorial SUBDERE / BCN (vía `chile-hub` CC-BY).
4. **Indicadores Nacionales en Vivo:** Banco Central de Chile (vía `mindicador.cl` y Boostr), Centro Sismológico Nacional y Feriados Legales 2027 (vía Boostr).

---

## Endpoints Públicos (API y GEO)

- `GET /api/v1/comunas` — 346 comunas con código CUT y estadísticas MINSAL DEIS (`?region=metropolitana&q=santiago&limit=20`).
- `GET /api/v1/urgencias` — 784 servicios de urgencia vigentes (`?comuna=puente-alto&region=metropolitana&tipo=sar&q=hospital`).
- `GET /llms.txt` y `GET /llms-full.txt` — Índice y resumen factual en Markdown para asistentes IA.
- `GET /ads.txt` — Generado dinámicamente desde `NEXT_PUBLIC_ADSENSE_ID`.

---

## Desarrollo Local

```bash
# 1. Instalar dependencias
pnpm install

# 2. (Opcional) Actualizar snapshots verificados desde APIs oficiales en vivo
pnpm run snapshot:update

# 3. Verificación de tipos y build de producción
pnpm typecheck
pnpm build

# 4. Servidor de desarrollo
pnpm dev
```

Copia `.env.example` a `.env.local` si deseas personalizar URLs de portales hermanos o probar `NEXT_PUBLIC_ADSENSE_ID`.

---

## Aviso Legal

OpenDataChile es un portal cívico independiente de datos abiertos y **no está afiliado al Gobierno de Chile**. Todas las fuentes oficiales se citan y enlazan en cada página. Ante una emergencia médica vital en Chile, llama al **SAMU 131** o a **Salud Responde 600 360 7777**.