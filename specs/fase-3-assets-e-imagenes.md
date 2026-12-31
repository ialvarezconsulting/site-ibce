# Spec — Fase 3: Assets e imágenes optimizadas

**Proyecto:** Sitio web IBCE (Astro) — `src/landing/`
**Fase:** 3 de 7 (`steps.md`)
**Depende de:** Fase 1 (`specs/fase-1-estructura-base.md`) — carpetas `public/images` y `public/logos`; Fase 2 (`specs/fase-2-diccionarios-y-datos.md`) — claves `images.worshipAlt`, `images.pastorAlt`, `images.entranceAlt` y contrato `data-alt-es` / `data-alt-en`
**Habilita:** Fases 4–7 (componentes, interactividad, SEO y verificación final)

---

## 1. Objetivo

Dejar disponibles en `src/landing/public/` todas las imágenes optimizadas y logotipos que consumirán los componentes, con un contrato tipado que garantice dimensiones estables, carga diferida y ausencia de rutas hacia `context/`:

1. Generar 12 variantes WebP (`640w`, `1280w`, `1600w`) de las cuatro fotos aprobadas directamente en `src/landing/public/images/`, sin modificar `context/`.
2. Copiar los tres SVG aprobados del logotipo a `src/landing/public/logos/`.
3. Crear `src/data/assets.ts` con `IMAGES` y `LOGOS` como única fuente de rutas, `srcset`, `sizes`, dimensiones intrínsecas, estrategia de carga y clave de `alt`.
4. Añadir `scripts/validate-assets.mjs` y el script npm `check:assets` para comprobar existencia, formato y coherencia de los assets.

**Fuentes de verdad:** `steps.md` (fase 3), `AGENTS.md`, `context/iglesia-ibce.md`, `context/mock-up/landing/index.html` (solo lectura, por rangos), `context/images/gallery/`, `context/images/logos/`, `scripts/optimize-images.ps1`, `specs/fase-2-diccionarios-y-datos.md`.
**Restricción:** no modificar, mover ni borrar nada dentro de `context/`; las herramientas de esta fase solo leen originales de `context/` y escriben en `src/landing/`.

---

## 2. Alcance

### Dentro de alcance

- Generar desde los originales de `context/images/gallery/` las 12 variantes `-640w.webp`, `-1280w.webp` y `-1600w.webp` de:
  - `nosotros_20.png` (hero)
  - `nosotros_13.jpg` (identidad — culto)
  - `pastos_danilo_wife.jpg` (identidad — pastor)
  - `nosotros_16.jpg` (foto de entrada / full-bleed)
- Copiar los SVG aprobados a `src/landing/public/logos/`:
  - `IBCE-COLOR.svg`
  - `IBCE-BLACK.svg`
  - `IBCE-WHITE.svg`
- Eliminar `src/landing/public/images/.gitkeep` y `src/landing/public/logos/.gitkeep`.
- Crear `src/landing/src/data/assets.ts` con `IMAGES`, `LOGOS` y sus tipos.
- Crear `src/landing/scripts/validate-assets.mjs` y añadir `"check:assets": "node scripts/validate-assets.mjs"` a `src/landing/package.json`.
- Documentar el contrato exacto de `<img>` que aplicará la Fase 4.

### Fuera de alcance (fases posteriores)

- Crear o modificar `Header`, `Hero`, `Identidad`, `Ministerios`, `ObraSocial`, `Footer` o sus estilos (Fase 4); en esta fase la página sigue con el `h1` provisional de la Fase 2.
- Modificar `global.css`, `BaseLayout.astro` o `index.astro`.
- Implementar `loading`/`srcset` reales en el DOM o preload del hero (Fase 4 y, si aplica, Fase 6).
- Favicon, Open Graph, JSON-LD, `hreflang` y verificación de enlaces (Fase 6).
- Añadir fotos reales de obra social: aún no existen originales aprobados; se incorporarán cuando estén disponibles añadiendo variantes, claves de `alt` en `es`/`en` y su entrada en `IMAGES`.
- Dependencias npm nuevas, HTML/JS de idioma o cambios de accesibilidad interactiva (Fases 5–6).

---

## 3. Assets y contrato de imágenes

### 3.1 Árbol de archivos resultante

```
src/landing/
├── public/
│   ├── images/
│   │   ├── nosotros_20-640w.webp
│   │   ├── nosotros_20-1280w.webp
│   │   ├── nosotros_20-1600w.webp
│   │   ├── nosotros_13-640w.webp
│   │   ├── nosotros_13-1280w.webp
│   │   ├── nosotros_13-1600w.webp
│   │   ├── pastos_danilo_wife-640w.webp
│   │   ├── pastos_danilo_wife-1280w.webp
│   │   ├── pastos_danilo_wife-1600w.webp
│   │   ├── nosotros_16-640w.webp
│   │   ├── nosotros_16-1280w.webp
│   │   └── nosotros_16-1600w.webp
│   └── logos/
│       ├── IBCE-COLOR.svg
│       ├── IBCE-BLACK.svg
│       └── IBCE-WHITE.svg
├── scripts/
│   ├── validate-content.mjs        # sin cambios
│   └── validate-assets.mjs         # nuevo
└── src/
    └── data/
        ├── content.ts              # sin cambios
        ├── site.ts                 # sin cambios
        └── assets.ts               # nuevo
```

### 3.2 Generación de imágenes

Ejecutar desde la raíz del repositorio y escribir **directamente** en `src/landing/public/images/` (no en `context/images/optimized/`), para respetar la prohibición de modificar `context/`:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/optimize-images.ps1 `
  -Files "nosotros_20.png,nosotros_13.jpg,nosotros_16.jpg,pastos_danilo_wife.jpg" `
  -Widths "640,1280,1600" `
  -OutDir "src/landing/public/images"
```

- El script usa `ffmpeg` con `libwebp`, calidad 82 y `scale='min(iw,${w})':-2`; no amplía imágenes cuyo ancho original sea menor que el ancho pedido.
- Nombres esperados: `<base>-<ancho>w.webp` para los tres anchos de cada archivo (12 archivos).
- Si se regenera tras cambiar un original, añadir `-Force`.
- Los archivos ya existentes en `context/images/optimized/` (solo variante 1280) se dejan intactos; no son la fuente de esta fase.

| Original en `context/images/gallery/` | Clave en `IMAGES` | Dimensiones originales | Uso previsto en la maqueta | Variantes públicas |
|---|---|---|---|---|
| `nosotros_20.png` | `hero` | `1774 × 887` (2:1) | Fondo decorativo del hero | `nosotros_20-{640,1280,1600}w.webp` |
| `nosotros_13.jpg` | `worship` | `1484 × 1113` (4:3) | Fila «Qué creemos» en Identidad | `nosotros_13-{640,1280,1600}w.webp` |
| `pastos_danilo_wife.jpg` | `pastor` | `1356 × 2048` (retrato) | Fila invertida «Historia y liderazgo» | `pastos_danilo_wife-{640,1280,1600}w.webp` |
| `nosotros_16.jpg` | `entrance` | `1484 × 1113` (4:3) | Full-bleed al final de Ministerios según la maqueta actual | `nosotros_16-{640,1280,1600}w.webp` |

Nota: los archivos de bucket `1600w` de `nosotros_13`, `nosotros_16` y `pastos_danilo_wife` conservan el ancho original (1484, 1484 y 1356 px respectivamente) porque el script nunca amplía; los descriptores de `srcset` usan los buckets nominales `640w` / `1280w` / `1600w` coherentes con el nombre del archivo.

### 3.3 Logotipos

Copiar byte a byte los SVG aprobados (sin editarlos) y retirar los `.gitkeep` de las carpetas públicas:

```powershell
Copy-Item "context/images/logos/svg/IBCE-COLOR.svg" "src/landing/public/logos/IBCE-COLOR.svg"
Copy-Item "context/images/logos/variantes/IBCE-BLACK.svg" "src/landing/public/logos/IBCE-BLACK.svg"
Copy-Item "context/images/logos/variantes/IBCE-WHITE.svg" "src/landing/public/logos/IBCE-WHITE.svg"
Remove-Item "src/landing/public/images/.gitkeep", "src/landing/public/logos/.gitkeep"
```

Uso previsto por la Fase 4:

| Constante | Archivo | Fondo / uso |
|---|---|---|
| `LOGOS.color` | `/logos/IBCE-COLOR.svg` | Cabecera sobre fondo claro (`#f9fcfa`) |
| `LOGOS.white` | `/logos/IBCE-WHITE.svg` | Footer oscuro (`#06100a`) |
| `LOGOS.black` | `/logos/IBCE-BLACK.svg` | Reservado para contextos monocromáticos claros y favicon (Fase 6) |

Los SVG miden `1024 × 1024` con `viewBox="0 0 1024 1024"` y margen interno; no se recortan ni se reescriben en esta fase. La Fase 4 los usa como `<img>` decorativa (`alt=""` + `aria-hidden="true"`, porque el enlace de marca ya tiene `aria-label`) con `width="1024" height="1024"` y ajusta el tamaño visual por CSS.

### 3.4 `src/data/assets.ts`

```ts
import type { Dictionary } from "./content";

export type ImageKey = "hero" | "worship" | "pastor" | "entrance";
export type ImageAltKey = keyof Dictionary["images"];

export interface ResponsiveImage {
  readonly src: string;
  readonly srcset: string;
  readonly sizes: string;
  readonly width: number;
  readonly height: number;
  readonly loading: "eager" | "lazy";
  readonly fetchpriority?: "high";
  readonly decoding: "async";
  readonly altKey: ImageAltKey | null;
}

export const IMAGES = {
  hero: {
    src: "/images/nosotros_20-1280w.webp",
    srcset:
      "/images/nosotros_20-640w.webp 640w, /images/nosotros_20-1280w.webp 1280w, /images/nosotros_20-1600w.webp 1600w",
    sizes: "100vw",
    width: 1774,
    height: 887,
    loading: "eager",
    fetchpriority: "high",
    decoding: "async",
    altKey: null,
  },
  worship: {
    src: "/images/nosotros_13-1280w.webp",
    srcset:
      "/images/nosotros_13-640w.webp 640w, /images/nosotros_13-1280w.webp 1280w, /images/nosotros_13-1600w.webp 1600w",
    sizes: "(max-width: 900px) 100vw, 52vw",
    width: 1484,
    height: 1113,
    loading: "lazy",
    decoding: "async",
    altKey: "worshipAlt",
  },
  pastor: {
    src: "/images/pastos_danilo_wife-1280w.webp",
    srcset:
      "/images/pastos_danilo_wife-640w.webp 640w, /images/pastos_danilo_wife-1280w.webp 1280w, /images/pastos_danilo_wife-1600w.webp 1600w",
    sizes: "(max-width: 900px) 100vw, 52vw",
    width: 1356,
    height: 2048,
    loading: "lazy",
    decoding: "async",
    altKey: "pastorAlt",
  },
  entrance: {
    src: "/images/nosotros_16-1280w.webp",
    srcset:
      "/images/nosotros_16-640w.webp 640w, /images/nosotros_16-1280w.webp 1280w, /images/nosotros_16-1600w.webp 1600w",
    sizes: "100vw",
    width: 1484,
    height: 1113,
    loading: "lazy",
    decoding: "async",
    altKey: "entranceAlt",
  },
} as const satisfies Record<ImageKey, ResponsiveImage>;

export const LOGOS = {
  color: "/logos/IBCE-COLOR.svg",
  black: "/logos/IBCE-BLACK.svg",
  white: "/logos/IBCE-WHITE.svg",
} as const;
```

Reglas del módulo:

- Todas las rutas son absolutas desde la raíz del sitio (`/images/...`, `/logos/...`); prohibido `../`, `context/` o `/src/`.
- `width` y `height` son las dimensiones intrínsecas del original para fijar la relación de aspecto y evitar CLS; la Fase 4 añade los `width`/`height` como atributos y el recorte visual por CSS (`aspect-ratio` + `object-fit: cover`).
- `altKey` referencia una clave existente de `Dictionary["images"]`; `hero` es decorativa y usa `null`.
- El fallback `src` es la variante de 1280 px; el navegador elige la variante con `srcset` y `sizes`.
- No se usa `<picture>` ni se añaden formatos distintos de WebP.

---

## 4. Contrato con componentes (Fase 4) y validador

### 4.1 Atributos obligatorios de `<img>`

| Imagen | Contexto / sección | `loading` / `fetchpriority` / `decoding` | `sizes` | Tratamiento visual en la maqueta | `alt` |
|---|---|---|---|---|---|
| `IMAGES.hero` | `.hero-bg` (`aria-hidden="true"` en el contenedor) | `eager` / `high` / `async` | `100vw` | Fondo a pantalla completa, `object-fit: cover; object-position: center` | `alt=""` (decorativa, sin clave de diccionario) |
| `IMAGES.worship` | Figura de «Qué creemos» (`#identidad`) | `lazy` / — / `async` | `(max-width: 900px) 100vw, 52vw` | `aspect-ratio: 3 / 2; object-fit: cover; object-position: center` | `es.images.worshipAlt` + `data-alt-es` / `data-alt-en` |
| `IMAGES.pastor` | Figura de «Historia y liderazgo» (`#identidad`) | `lazy` / — / `async` | `(max-width: 900px) 100vw, 52vw` | `aspect-ratio: 3 / 2; object-fit: cover; object-position: center 15%` | `es.images.pastorAlt` + `data-alt-es` / `data-alt-en` |
| `IMAGES.entrance` | Figura full-bleed al final de `#ministerios` según la maqueta actual | `lazy` / — / `async` | `100vw` | `21 / 9` en escritorio y `4 / 3` hasta `900px`, `object-fit: cover` | `es.images.entranceAlt` + `data-alt-es` / `data-alt-en` |

Patrón ilustrativo que aplicará la Fase 4 (no se implementa en esta fase):

```astro
---
import { IMAGES } from "../data/assets";
import { es, en } from "../data/content";

const img = IMAGES.worship;
const altKey = img.altKey!;
---

<img
  src={img.src}
  srcset={img.srcset}
  sizes={img.sizes}
  width={img.width}
  height={img.height}
  loading={img.loading}
  decoding={img.decoding}
  alt={es.images[altKey]}
  data-alt-es={es.images[altKey]}
  data-alt-en={en.images[altKey]}
/>
```

- El hero se renderiza siempre como `<img>` con `alt=""` dentro de un contenedor `aria-hidden="true"`; no necesita `data-alt-*` ni clave en `content.ts`.
- Las imágenes informativas conservan exactamente el contrato de la Fase 2 (`alt` en español inicial y `data-alt-es` / `data-alt-en`) para que el script de idioma de la Fase 5 no cargue el diccionario.
- Las imágenes no llevan texto alternativo inventado en el componente: todo `alt` proviene de `content.ts`.
- Todas las imágenes usan `decoding="async"`; solo el hero es `eager` y llevará `fetchpriority="high"`.

### 4.2 `scripts/validate-assets.mjs`

Script Node sin dependencias (Node 24, importa `src/data/assets.ts` y `content.ts`). Debe salir con código distinto de 0 si:

1. Falta alguno de los 12 WebP esperados (`4 claves × 3 anchos`) o alguno de los 3 SVG, o está vacío.
2. Algún WebP no empieza por la firma `RIFF....WEBP` o algún logo no contiene `<svg`.
3. `IMAGES` no tiene exactamente las claves `hero`, `worship`, `pastor`, `entrance`, o `LOGOS` no tiene exactamente `color`, `black`, `white`.
4. Alguna ruta de `src`, `srcset` o `LOGOS` no empieza por `/images/` o `/logos/` respectivamente, contiene `context/` o `..`, o no resuelve a un archivo existente dentro de `src/landing/public/`.
5. `srcset` no contiene exactamente los descriptores `640w`, `1280w` y `1600w`, o el `src` no corresponde a la variante `-1280w.webp`.
6. `width` o `height` no son enteros positivos.
7. `hero` no es `loading: "eager"`, `fetchpriority: "high"` y `altKey: null`; o alguna imagen informativa no es `loading: "lazy"` con un `altKey` presente en `es.images` y `en.images`.

Añadir en `src/landing/package.json`:

```json
"check:assets": "node scripts/validate-assets.mjs"
```

---

## 5. Criterios de aceptación

1. Existen los 12 WebP en `src/landing/public/images/` con los nombres y buckets de la sección 3.1; fueron generados desde los originales de `context/images/gallery/` con el script oficial y no se amplía ninguna imagen.
2. Existen los 3 SVG en `src/landing/public/logos/` y son copias idénticas de los aprobados en `context/images/logos/`; los `.gitkeep` de `public/images` y `public/logos` fueron retirados.
3. `src/data/assets.ts` exporta `ImageKey`, `ImageAltKey`, `ResponsiveImage`, `IMAGES` y `LOGOS` con los valores literales de la sección 3.4; todas las rutas son `/images/...` o `/logos/...`, sin referencias a `context/`.
4. El contrato `srcset`/`sizes`/`width`/`height`/`loading`/`decoding`/`fetchpriority`/`altKey` está documentado y cubre las cuatro imágenes: hero decorativa con `alt=""` y `aria-hidden="true"`, y tres imágenes informativas con `data-alt-es`/`data-alt-en` desde `content.ts`.
5. Existe `scripts/validate-assets.mjs`, `package.json` incluye `check:assets` y el validador comprueba las siete reglas de la sección 4.2.
6. `npm run check:assets`, `npm run check:content` y `npm run build` finalizan sin errores dentro de `src/landing/`.
7. Tras el build, `dist/images/` contiene los 12 WebP y `dist/logos/` los 3 SVG; no hay rutas `context/`, `images/gallery` ni `../` hacia `context/` en `src/landing/src`, `src/landing/public` ni `dist`.
8. No se modificó ni creó nada dentro de `context/` (`git status --short context` vacío), no se añadieron dependencias npm y `global.css`, `BaseLayout.astro` e `index.astro` permanecen sin cambios.

---

## 6. Verificación

```powershell
cd src/landing
npm run check:assets
npm run check:content
npm run build
```

Comprobaciones complementarias (desde la raíz del repositorio o `src/landing/` según se indica):

```powershell
# Inventario de assets públicos (esperado: 12 .webp y 3 .svg, ningún archivo de 0 bytes)
Get-ChildItem src/landing/public/images, src/landing/public/logos -File |
  Select-Object Directory, Name, Length

# Copias del build
Get-ChildItem dist/images, dist/logos -File | Select-Object Directory, Name, Length

# Sin rutas hacia context/ ni galería original en código, assets públicos o build
Get-ChildItem src, public, dist -Recurse -File -Include *.ts,*.astro,*.css,*.js,*.html |
  Select-String -Pattern 'context/|images/gallery|\.\./\.\./images'

# context/ intacto
git status --short context
```

Resultado esperado: `check:assets`, `check:content` y `build` sin errores; 12 WebP y 3 SVG en `public` y en `dist`; `Select-String` sin coincidencias; `git status --short context` vacío.

---

## 7. Riesgos y decisiones

- **Salida directa a `public/images`:** `steps.md` menciona generar en `context/images/optimized/`, pero el proyecto y esta fase prohíben modificar `context/`. El script admite `-OutDir`; se usa `src/landing/public/images` como salida directa y se dejan intactos los archivos ya existentes en `context/images/optimized/`. Así no hay paso de copia ni escritura en `context/`.
- **Variantes `1600w` sin ampliar:** el script usa `min(iw, ancho)`; en fotos cuyo original mide menos de 1600 px el archivo `-1600w.webp` mantiene el ancho original. Se conserva el descriptor nominal `1600w` alineado con el nombre generado por el script; es la variante de mayor tamaño disponible y no provoca ampliación.
- **Ubicación de `nosotros_16`:** `steps.md` (fase 3 y fase 4) la asocia a Obra social, pero la maqueta actual la usa como full-bleed al final de Ministerios y Obra social no tiene fotos. El asset y su `alt` (`entranceAlt`) se nombran según el uso real de la maqueta y la clave ya existente en `content.ts`; la colocación se resolverá en Fase 4 sin duplicar assets.
- **Fotos de obra social pendientes:** no hay originales aprobados de entrega de alimentos/sillas; no se inventan imágenes ni claves `alt`. Cuando existan, se generarán sus variantes y se añadirán a `IMAGES` y a `images.*Alt` en `es`/`en`.
- **Logos completos vs. símbolo de la maqueta:** los SVG aprobados tienen `viewBox="0 0 1024 1024"` con margen interno, mientras la maqueta incrusta un `<symbol>` recortado con `viewBox="262 258 500 508"`. Se copian sin alterar (son los archivos oficiales); la Fase 4 compensará el tamaño por CSS si es necesario para igualar el tamaño visual de 28 px.
- **Hero decorativo:** el fondo del hero no tiene significado propio y la maqueta lo oculta con un velo; se mantiene `alt=""` y `aria-hidden="true"` sin clave de diccionario, con `fetchpriority="high"` para no penalizar el LCP.
- **Sin `<picture>` ni JavaScript de carga:** `srcset` + `sizes` con WebP cubre los navegadores objetivo y evita marcado extra; el validador protege que todas las variantes referenciadas existan.
