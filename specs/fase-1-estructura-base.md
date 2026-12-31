# Spec — Fase 1: Estructura base y estilos globales

**Proyecto:** Sitio web IBCE (Astro) — `src/landing/`
**Fase:** 1 de 7 (`steps.md`)
**Depende de:** Fase 0 (proyecto Astro inicializado en `src/landing/`)
**Habilita:** Fases 2–7 (datos, assets, componentes, interactividad, SEO)

---

## 1. Objetivo

Dejar preparada la base técnica y visual del sitio dentro de `src/landing/`:

1. Estructura de carpetas acordada en `steps.md`.
2. Tokens de diseño y reglas base extraídos de la maqueta en `src/styles/global.css`.
3. Tipografías `Newsreader` y `DM Sans` cargadas desde Google Fonts en el layout.
4. `BaseLayout.astro` como envoltorio común de páginas, con `lang="es"`, metadatos mínimos y slot de contenido.

**Fuentes de verdad:** `context/mock-up/landing/index.html` (solo lectura, por rangos), `context/mock-up/landing/paleta.md`, `AGENTS.md`.
**Restricción:** no modificar ni borrar nada dentro de `context/`.

---

## 2. Alcance

### Dentro de alcance

- Crear la estructura de carpetas bajo `src/landing/`:
  ```
  src/landing/
  ├── public/
  │   ├── images/
  │   └── logos/
  └── src/
      ├── components/
      ├── data/
      ├── layouts/
      │   └── BaseLayout.astro
      ├── pages/
      │   └── index.astro
      ├── scripts/
      └── styles/
          └── global.css
  ```
- Extraer a `global.css` los tokens `:root` de la maqueta y las reglas base:
  - `box-sizing` universal.
  - `html` (`scroll-behavior`, colores, fuente, `font-size`, suavizado, `text-rendering`).
  - `body` (márgenes, fondo, color, `line-height`, `overflow-x`).
  - `img` (bloque, `max-width: 100%`, `height: auto`).
  - Enlaces (`text-decoration-thickness`, `text-underline-offset`).
  - Foco visible (`outline: 2px solid var(--ink)`, `outline-offset: 3px`).
  - Utilidades globales: `.container`, `.skip-link` y su estado `:focus`.
  - `prefers-reduced-motion: reduce` (desactiva `scroll-behavior` y transiciones).
- Cargar las fuentes con los mismos pesos y ejes que la maqueta:
  `DM Sans` 400/500/600/400-itálica y `Newsreader` 400/500 + 400-itálica con `opsz 6..72`.
- Definir respaldos `Georgia` / `system-ui` en los tokens de fuente.
- Crear `BaseLayout.astro`:
  - `<!doctype html>`, `<html lang="es">`.
  - `charset` UTF-8 y `viewport`.
  - `title` y `description` como props con valores iniciales en español (base para la Fase 6).
  - `preconnect` a Google Fonts y hoja de estilos de fuentes.
  - Importación de `../styles/global.css`.
  - `<slot />` en `<body>`.
- Actualizar `src/pages/index.astro` para renderizar dentro de `BaseLayout` con un contenido mínimo de verificación.

### Fuera de alcance (fases posteriores)

- Diccionarios ES/EN y lógica de cambio de idioma (Fases 2 y 5).
- Optimización/copia de imágenes y logos a `public/` (Fase 3).
- Componentes `Header`, `Hero`, `Identidad`, `Ministerios`, `ObraSocial`, `Footer` y sus estilos de sección (Fase 4).
- Menú móvil, persistencia en `localStorage` y accesibilidad interactiva (Fase 5).
- Open Graph, favicon, JSON-LD y verificación de enlaces (Fase 6).
- Contenido real de la página (Fase 4).

---

## 3. Tokens y reglas de diseño

### 3.1 Tokens (`:root`)

Tomados literalmente de la maqueta:

```css
:root {
  --bg: #f9fcfa;
  --ink: #06100a;
  --ink-muted: #4a5850;
  --primary: #56bb7c;
  --accent: #c69673;
  --accent-ink: #8c6142;
  --rule: rgba(198, 150, 115, 0.55);
  --rule-soft: rgba(6, 16, 10, 0.12);
  --footer-muted: #a8bbb0;

  --font-serif: "Newsreader", Georgia, "Times New Roman", serif;
  --font-sans: "DM Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;

  --container: 1120px;
  --gutter: clamp(1.25rem, 4vw, 3rem);
}
```

### 3.2 Reglas de contraste WCAG (obligatorias)

- Texto sobre `--primary` siempre `--ink` (`#06100a`, 8.10:1). Prohibido `#f9fcfa`/blanco sobre `#56bb7c`.
- Acento en texto sobre fondo claro: `--accent-ink` (`#8c6142`, 5.21:1).
- `--accent` (`#c69673`) solo para líneas `1px`, puntos, subrayados decorativos y encabezados en footer oscuro.
- Texto atenuado: `--ink-muted` sobre claro y `--footer-muted` sobre `--ink`.
- Superficies planas: sin `box-shadow` ni degradados.

### 3.3 Tipografía

- Títulos: `var(--font-serif)` (`Newsreader`, respaldo `Georgia`).
- Cuerpo/UI: `var(--font-sans)` (`DM Sans`, respaldo `system-ui`).
- Tamaño base `16px`, `line-height: 1.65` en `body`.

---

## 4. Contrato de `BaseLayout.astro`

| Prop | Tipo | Valor por defecto |
|---|---|---|
| `title` | `string` | `Iglesia Bíblica Camino de Esperanza, Guayabo de Bagaces` |
| `description` | `string` | Descripción en español de la maqueta (horarios y ubicación) |

- Debe emitir un único `<html>` con `lang="es"`, `<head>` completo y `<body>` con `<slot />`.
- Los estilos globales se importan una sola vez desde el layout.
- `index.astro` no duplica `<html>`, `<head>` ni `<body>`.
- El layout no debe contener estilos de sección ni lógica de idioma en esta fase.

---

## 5. Criterios de aceptación

1. Existe la estructura de carpetas indicada en `src/landing/` (las carpetas vacías se conservan con `.gitkeep`).
2. `src/landing/src/styles/global.css` contiene todos los tokens `:root` y las reglas base de la maqueta, sin `box-shadow` ni degradados.
3. `BaseLayout.astro` carga `Newsreader` y `DM Sans` con los mismos pesos de la maqueta y define `Georgia` / `system-ui` como respaldos.
4. `BaseLayout.astro` usa `lang="es"`, incluye `meta viewport`, importa `global.css` y expone `<slot />`.
5. `src/pages/index.astro` usa `BaseLayout`.
6. `npm run build` dentro de `src/landing/` finaliza sin errores.
7. El HTML generado incluye la hoja de fuentes, el CSS global y fondo `#f9fcfa` aplicado desde `html`/`body`.
8. No se modificó ningún archivo de `context/` y no hay rutas a `context/` en el código.

---

## 6. Verificación

```powershell
cd src/landing
npm run build
```

Revisar en `dist/index.html`:
- `<html lang="es">`
- `<meta name="viewport" ...>`
- enlace a `fonts.googleapis.com` con `Newsreader` y `DM Sans`
- hoja de estilos generada con `--bg: #f9fcfa` y sin `box-shadow`/`linear-gradient`

---

## 7. Riesgos y decisiones

- **CSS por sección:** en Fase 1 solo se mueven tokens y reglas base; los estilos de cada componente se definirán junto a su componente en Fase 4 (Astro los incluye por página).
- **Idioma:** el layout inicia en `es`; la Fase 5 actualizará `document.documentElement.lang` y los metadatos al cambiar a `en`.
- **Carpetas vacías:** se usa `.gitkeep` para que Git conserve `public/images`, `public/logos`, `components`, `data` y `scripts` antes de poblarlas.
- **Sin dependencias nuevas:** no se añaden paquetes npm en esta fase.
