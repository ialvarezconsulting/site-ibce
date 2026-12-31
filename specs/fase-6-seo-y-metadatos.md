# Spec — Fase 6: SEO y metadatos

**Proyecto:** Sitio web IBCE (Astro) — `src/landing/`
**Fase:** 6 de 7 (`steps.md`)
**Depende de:** Fase 2 (`specs/fase-2-diccionarios-y-datos.md`) — `es.meta`/`en.meta` con `title` y `description` bilingües, `LINKS` y `SITE`; Fase 3 (`specs/fase-3-assets-e-imagenes.md`) — `public/logos/IBCE-BLACK.svg` reservado para favicon; Fase 5 (`specs/fase-5-interactividad-y-accesibilidad.md`) — `BaseLayout` con `title`/`description` bilingües y `data-es`/`data-en`, y `src/scripts/main.ts` que actualiza `<html lang>`, `<title>` y `<meta name="description">` en cliente
**Habilita:** Fase 7 (verificación final, documentación de comandos y revisión en producción)

---

## 1. Objetivo

Completar los metadatos del sitio sin añadir dependencias ni duplicar textos:

1. Añadir Open Graph básico (`og:type`, `og:title`, `og:description`, `og:locale`) en `BaseLayout.astro`, con título, descripción y locale bilingües que se actualicen al cambiar de idioma en cliente.
2. Añadir el favicon usando el logo oficial `public/logos/IBCE-BLACK.svg` (sin crear copias binarias nuevas).
3. Extender `src/scripts/main.ts` para que todos los `<meta>` con `data-es`/`data-en` (description y Open Graph) actualicen su atributo `content` al cambiar de idioma, manteniendo `document.title`, `<html lang>` y `aria-pressed` ya existentes.
4. Verificar que todos los enlaces externos navegables usen `target="_blank"` y `rel="noopener noreferrer"` y que sus URLs coincidan exactamente con las oficiales de `AGENTS.md` / `LINKS`.

**Fuentes de verdad:** `steps.md` (fase 6), `AGENTS.md` (datos y enlaces oficiales, assets/logos), `context/mock-up/landing/index.html` (líneas 1–21: `<head>` de referencia), `context/mock-up/landing/paleta.md`, `specs/fase-2-diccionarios-y-datos.md`, `specs/fase-3-assets-e-imagenes.md`, `specs/fase-5-interactividad-y-accesibilidad.md`.
**Restricción:** no modificar ni borrar nada dentro de `context/`.

---

## 2. Alcance

### Dentro de alcance

- Modificar `src/landing/src/layouts/BaseLayout.astro`:
  - añadir `<link rel="icon" ...>` apuntando a `/logos/IBCE-BLACK.svg`;
  - añadir las etiquetas Open Graph básicas con `data-es`/`data-en` en `og:title`, `og:description` y `og:locale`.
- Modificar `src/landing/src/scripts/main.ts`:
  - sustituir el tratamiento puntual de `meta[name="description"]` por una actualización genérica de todos los `meta[data-es][data-en]` (`setAttribute("content", ...)`).
- Verificar (y corregir solo si falla) en `src/landing/src/components/*.astro` y `src/landing/src/data/site.ts`:
  - enlaces externos navegables con `target="_blank"` y `rel="noopener noreferrer"`;
  - URLs exactas de Google Maps (lugar y ruta), Facebook y Google Forms;
  - ausencia de `tel:`, `mailto:` y WhatsApp.
- Verificar en el HTML generado (`dist/index.html`) los metadatos, favicon y enlaces externos.

### Fuera de alcance (fases posteriores)

- Documentación de comandos y tareas pendientes en `steps.md`/README y revisión final de escritorio/móvil (Fase 7).
- `canonical`, `hreflang`, `og:url`, `og:image`, `twitter:card`, JSON-LD, sitemap y `robots.txt`: no hay dominio de producción definido en las fuentes y no se inventan URLs absolutas.
- Cambios en diccionarios (`content.ts`), datos (`site.ts`, `assets.ts`), componentes de sección, estilos (`global.css`), `package.json`, scripts validadores o dependencias npm.
- Nuevos assets, favicon PNG/ICO o copias de logos; fotos reales de obra social.
- Cambios de copy, diseño, contraste o accesibilidad ya cubiertos en fases anteriores.

---

## 3. Arquitectura e implementación

### 3.1 Árbol de archivos resultante

```
src/landing/src/
├── layouts/
│   └── BaseLayout.astro    # modifica: favicon + Open Graph bilingüe
└── scripts/
    └── main.ts             # modifica: actualización genérica de meta[data-es][data-en]
```

Sin cambios: `src/data/*.ts`, `src/components/*.astro`, `src/pages/index.astro`, `src/styles/global.css`, `public/`, `package.json`, `scripts/*.mjs`.

### 3.2 `BaseLayout.astro` — favicon y Open Graph

Mantener las props y valores por defecto actuales (`title`, `titleEn`, `description`, `descriptionEn` con respaldo en `es.meta`/`en.meta`) y los nodos `<title>` y `<meta name="description">` con `data-es`/`data-en` sin cambios de contrato.

En `<head>`, después de `<meta name="description" ...>` y antes de los `preconnect` de fuentes, añadir:

```astro
<link rel="icon" href="/logos/IBCE-BLACK.svg" type="image/svg+xml" />
<meta property="og:type" content="website" />
<meta
  property="og:title"
  content={title}
  data-es={title}
  data-en={titleEn}
/>
<meta
  property="og:description"
  content={description}
  data-es={description}
  data-en={descriptionEn}
/>
<meta
  property="og:locale"
  content="es_CR"
  data-es="es_CR"
  data-en="en_US"
/>
```

Reglas:

1. `og:title` y `og:description` reutilizan exactamente las props `title`/`titleEn` y `description`/`descriptionEn`; no se duplican textos ni se añaden claves a `content.ts`.
2. El `content` inicial es el español (`title`, `description`, `"es_CR"`); el script aplica el idioma guardado en cliente igual que con `<title>` y `meta[name="description"]`.
3. `og:locale` usa `es_CR` (Costa Rica, `SITE.address.countryCode === "CR"`) y `en_US` como locale inglés estándar; ambos viven en atributos `data-es`/`data-en` para el cambio dinámico.
4. El favicon referencia el asset ya existente en `public/logos/IBCE-BLACK.svg` (ruta pública `/logos/IBCE-BLACK.svg`); no se crea `public/favicon.svg` ni se copia el SVG.
5. `<html lang="es">` se mantiene como render inicial; `main.ts` lo actualiza a `es`/`en`.
6. No se añaden `og:url`, `og:image`, `canonical` ni `hreflang` porque requieren una URL absoluta de producción no definida en el proyecto.

### 3.3 `src/scripts/main.ts` — actualización genérica de metadatos

Sustituir la consulta y rama específicas de `meta[name="description"]` por una colección genérica de todos los `<meta>` bilingües:

```ts
const metaTags = document.querySelectorAll<HTMLMetaElement>(
  "meta[data-es][data-en]",
);
```

Dentro de `setLang`, reemplazar el bloque de `metaDescription` por:

```ts
metaTags.forEach((meta) => {
  const value = lang === "en" ? meta.dataset.en : meta.dataset.es;
  if (typeof value === "string") meta.setAttribute("content", value);
});
```

Reglas:

1. El selector genérico cubre `meta[name="description"]`, `meta[property="og:title"]`, `meta[property="og:description"]` y `meta[property="og:locale"]` (y cualquier meta bilingüe futuro con `data-es`/`data-en`).
2. `title[data-es][data-en]` sigue tratándose aparte con `document.title`; el selector de textos visibles `[data-es][data-en]:not(title):not(meta)` no cambia.
3. Se conservan `document.documentElement.lang`, `aria-pressed`, `textContent`, `alt`, `aria-label`, `localStorage` (`ibce-lang`) y la lógica del menú móvil sin cambios.
4. Se mantiene la prohibición de `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write` y `eval`; no se añaden dependencias ni textos de copy al script.

### 3.4 Enlaces externos oficiales

Inventario esperado (sin cambios de código si la verificación pasa):

| Componente | Enlace | Constante | Atributos |
|---|---|---|---|
| `Hero.astro` | Tarjeta de bienvenida (Google Forms) | `LINKS.welcomeForm` | `target="_blank" rel="noopener noreferrer"` |
| `Hero.astro` | Cómo llegar (Google Maps ruta) | `LINKS.mapsDirections` | `target="_blank" rel="noopener noreferrer"` |
| `Footer.astro` | Ver en Google Maps (lugar) | `LINKS.mapsPlace` | `target="_blank" rel="noopener noreferrer"` |
| `Footer.astro` | Facebook oficial | `LINKS.facebook` | `target="_blank" rel="noopener noreferrer"` |
| `Footer.astro` | Tarjeta de bienvenida (Google Forms) | `LINKS.welcomeForm` | `target="_blank" rel="noopener noreferrer"` |

URLs exactas que deben permanecer (validadas también por `scripts/validate-content.mjs`):

- Lugar: `https://www.google.com/maps/place/Iglesia+B%C3%ADblica+Camino+de+Esperanza/@10.7016837,-85.2250672,17.71z/`
- Ruta: `https://www.google.com/maps/dir/?api=1&destination=10.7021264,-85.2238343`
- Embed (sin uso en componentes actuales): `https://www.google.com/maps?q=10.7021264,-85.2238343&z=16&output=embed`
- Facebook: `https://www.facebook.com/IglesiaBiblicaCaminodeEsperanza`
- Google Forms: `https://docs.google.com/forms/d/e/1FAIpQLScOfvXhiLUKsv11nsDPHeYaNmFvrRtczR_CFmcIkvU9SclyNw/viewform`

Notas:

- Los enlaces internos (`#inicio`, `#identidad`, `#ministerios`, `#obra-social`, `#contacto`) y los recursos de fuentes (`fonts.googleapis.com`, `fonts.gstatic.com`) no son enlaces externos navegables y no llevan `target`/`rel`.
- No debe existir ningún `tel:`, `mailto:` ni referencia a WhatsApp en el código fuente ni en `dist/`.

---

## 4. Contrato con fases anteriores y posteriores

- **Consumo de Fase 5:** `main.ts` conserva la API de comportamiento y los selectores existentes; solo amplía el tratamiento de `<meta>` de `meta[name="description"]` a `meta[data-es][data-en]`. `BaseLayout` conserva las props `title`/`titleEn`/`description`/`descriptionEn` y los nodos `<title>`/`meta[name="description"]` con `data-es`/`data-en`.
- **Consumo de Fase 3:** el favicon usa `/logos/IBCE-BLACK.svg`, ya copiado a `public/logos/` y verificado por `npm run check:assets`.
- **Fase 7:** el HTML generado expone metadatos ES/EN completos (title, description, Open Graph, favicon) y enlaces oficiales verificados para la revisión final y la documentación.

---

## 5. Criterios de aceptación

1. `BaseLayout.astro` incluye `<link rel="icon" href="/logos/IBCE-BLACK.svg" type="image/svg+xml" />` y no se crea ningún favicon duplicado en `public/`.
2. `BaseLayout.astro` emite `og:type` (`website`), `og:title`, `og:description` y `og:locale`; `og:title`/`og:description` reutilizan las props bilingües y `og:locale` tiene `data-es="es_CR"` y `data-en="en_US"`.
3. El render inicial de `dist/index.html` contiene `<html lang="es">`, `<title>` en español con `data-es`/`data-en`, `meta[name="description"]` en español con `data-es`/`data-en` y las cuatro etiquetas Open Graph con contenido inicial español.
4. `src/scripts/main.ts` actualiza el atributo `content` de todos los `meta[data-es][data-en]` al cambiar de idioma, además de `document.documentElement.lang`, `document.title`, `aria-pressed`, textos, `alt` y `aria-label`; no usa `innerHTML`/`outerHTML`/`insertAdjacentHTML`/`document.write`/`eval`.
5. Tras pulsar EN, `og:title`, `og:description` y `og:locale` pasan a los valores ingleses (`en_US`) y la meta description al texto inglés; al pulsar ES vuelven a los valores españoles (`es_CR`). La persistencia en `ibce-lang` y el respaldo ante `localStorage` bloqueado siguen funcionando.
6. Todos los enlaces externos navegables (`Hero` ×2, `Footer` ×3) tienen `target="_blank"` y `rel="noopener noreferrer"` y usan exactamente las constantes `LINKS` con las URLs oficiales de `AGENTS.md`.
7. No aparecen `tel:`, `mailto:` ni WhatsApp en `src/` ni en `dist/`; no se publican datos de contacto no autorizados.
8. `npm run check:content`, `npm run check:assets` y `npm run build` finalizan sin errores dentro de `src/landing/`.
9. `context/` permanece intacto; no se modifican `content.ts`, `site.ts`, `assets.ts`, `index.astro`, `global.css`, componentes de sección, `package.json` ni scripts validadores; no se añaden dependencias npm.
10. No se añaden `canonical`, `hreflang`, `og:url`, `og:image`, JSON-LD, sitemap ni `robots.txt` (fuera de alcance por falta de dominio de producción definido).

---

## 6. Verificación

### 6.1 Build y validadores

```powershell
cd src/landing
npm run check:content
npm run check:assets
npm run build
```

Resultado esperado: los tres comandos terminan sin errores y generan `dist/index.html` y el bundle de `src/scripts/main.ts` en `dist/_astro/`.

### 6.2 Comprobaciones estáticas

```powershell
# Metadatos y favicon en el layout
Select-String -Path src/layouts/BaseLayout.astro -Pattern 'rel="icon"|/logos/IBCE-BLACK\.svg|og:type|og:title|og:description|og:locale|es_CR|en_US'

# Metadatos y favicon en el HTML generado
Select-String -Path dist/index.html -Pattern '<link rel="icon" href="/logos/IBCE-BLACK\.svg" type="image/svg\+xml"'
Select-String -Path dist/index.html -Pattern 'property="og:type" content="website"'
Select-String -Path dist/index.html -Pattern 'property="og:title"'
Select-String -Path dist/index.html -Pattern 'property="og:description"'
Select-String -Path dist/index.html -Pattern 'property="og:locale" content="es_CR" data-es="es_CR" data-en="en_US"'
Select-String -Path dist/index.html -Pattern '<html lang="es"'
Select-String -Path dist/index.html -Pattern '<title data-es='
Select-String -Path dist/index.html -Pattern 'meta name="description"'

# Script: meta genérico y ausencia de APIs prohibidas
Select-String -Path src/scripts/main.ts -Pattern 'meta\[data-es\]\[data-en\]|setAttribute\("content"'
Select-String -Path src/scripts/*.ts -Pattern 'innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\('

# Bundle cliente conserva la actualización de metadatos
Get-ChildItem dist/_astro/*.js | Select-String -Pattern 'og:title|og:description|og:locale|setAttribute\("content"'

# Enlaces externos: target/rel y URLs oficiales
Select-String -Path src/components/*.astro -Pattern 'target="_blank"'
Select-String -Path src/components/*.astro -Pattern 'rel="noopener noreferrer"'
Select-String -Path src/components/*.astro -Pattern 'LINKS\.(mapsPlace|mapsDirections|facebook|welcomeForm)'
Select-String -Path src/components/*.astro,src/pages/index.astro,dist/index.html -Pattern 'tel:|mailto:|whatsapp'

# Alcance: context/ intacto y archivos fuera de alcance sin cambios
git status --short context
git diff --name-only -- src/landing/src/data/content.ts src/landing/src/data/site.ts src/landing/src/data/assets.ts src/landing/src/pages/index.astro src/landing/src/styles/global.css src/landing/src/components/Header.astro src/landing/src/components/Hero.astro src/landing/src/components/Identidad.astro src/landing/src/components/Ministerios.astro src/landing/src/components/ObraSocial.astro src/landing/src/components/Footer.astro src/landing/package.json src/landing/scripts
git status --short src/landing/public
```

Resultado esperado:

- Coincidencias en los checks de `BaseLayout.astro`, `dist/index.html`, `main.ts` y el bundle.
- Sin coincidencias en el `Select-String` de APIs prohibidas ni en el de `tel:`/`mailto:`/`whatsapp`.
- `git status --short context` vacío; `git diff --name-only` sin salida para los archivos fuera de alcance; `git status --short src/landing/public` vacío (no se crean assets nuevos).

### 6.3 Prueba manual en navegador

```powershell
cd src/landing
npm run preview
```

Verificar en la URL local:

1. **Pestaña y metadatos iniciales:** el título de la pestaña es el español; el favicon muestra el logo IBCE (`/logos/IBCE-BLACK.svg` responde 200). En DevTools (Elements) aparecen `meta[name="description"]`, `og:type`, `og:title`, `og:description` y `og:locale` con valores en español.
2. **Cambio a EN:** al pulsar EN, `<html lang="en">`, `document.title`, `meta[name="description"]`, `og:title`, `og:description` y `og:locale` (`en_US`) cambian a inglés; al recargar persiste; al pulsar ES vuelven al español (`es_CR`). Sin errores en consola.
3. **Enlaces externos:** los cinco enlaces externos navegables abren en pestaña nueva y apuntan a las URLs oficiales de `AGENTS.md`; no hay enlaces `tel:`, `mailto:` ni WhatsApp.

---

## 7. Riesgos y decisiones

- **Open Graph sin URL absoluta:** no se añaden `og:url`, `og:image`, `canonical` ni `hreflang` porque el proyecto no define un dominio de producción y no se deben inventar URLs. Cuando exista dominio, se podrán añadir sin cambiar el contrato actual.
- **`og:locale` bilingüe:** se usa `es_CR` (coherente con `SITE.address.countryCode`) y `en_US` como locale inglés estándar; ambos se actualizan en cliente mediante `data-es`/`data-en`, igual que el resto de metadatos.
- **Meta genérico en `main.ts`:** ampliar el selector a `meta[data-es][data-en]` evita ramas duplicadas por cada etiqueta Open Graph y mantiene la exclusión de `meta` en el selector de textos visibles (`:not(title):not(meta)`), por lo que no se escribe `textContent` en `<head>`.
- **Favicon sin duplicado:** se referencia directamente `/logos/IBCE-BLACK.svg` en lugar de copiarlo a `public/favicon.svg`; así se mantiene una única fuente para el logo monocromático y no se añaden binarios. El SVG es cuadrado (`1024×1024`) y legible como icono.
- **Render inicial en español:** el HTML servido sigue en español y el script aplica el idioma guardado al cargar; el comportamiento y el posible parpadeo mínimo son los mismos ya aceptados en Fase 5.
- **Enlaces externos ya conformes:** la verificación de Fase 4/5 muestra que `Hero` y `Footer` ya usan `LINKS` con `target="_blank"` y `rel="noopener noreferrer"`; esta fase solo audita y corrige si aparece una regresión, sin tocar componentes ni `site.ts`.
