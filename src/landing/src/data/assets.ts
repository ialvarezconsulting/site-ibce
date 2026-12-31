import type { Dictionary } from "./content";

/**
 * Prefijo público según `base` de Astro (p. ej. `/site-ibce` en GitHub Pages
 * de proyecto). En Node (validadores) `import.meta.env` no existe y la base
 * queda vacía, por lo que las rutas siguen empezando por `/images/` y
 * `/logos/` tal como espera `scripts/validate-assets.mjs`.
 */
const BASE = (
  (import.meta as ImportMeta & { env?: { BASE_URL?: string } }).env
    ?.BASE_URL ?? "/"
).replace(/\/$/, "");

const withBase = (path: string): string => `${BASE}${path}`;

const srcsetWithBase = (value: string): string =>
  value
    .split(", ")
    .map((entry) => {
      const [path, descriptor] = entry.split(" ");
      return `${withBase(path)} ${descriptor}`;
    })
    .join(", ");

export type ImageKey = "hero" | "worship" | "pastor" | "entrance";
export type ImageAltKey = keyof Dictionary["images"];

/**
 * Contrato de imagen responsiva para componentes (Fase 4).
 *
 * Reglas:
 * - `src` es el fallback de 1280 px y `srcset` declara los buckets
 *   `640w`, `960w`, `1280w` y `1600w` (WebP, sin `<picture>` ni otros formatos).
 * - `width` y `height` son las dimensiones intrínsecas del original para
 *   fijar la relación de aspecto y evitar CLS; el recorte visual se aplica
 *   por CSS (`aspect-ratio` + `object-fit: cover`).
 * - Todas las imágenes usan `decoding="async"`; solo el hero es `eager` y
 *   lleva `fetchpriority="high"`.
 * - `altKey` referencia una clave de `Dictionary["images"]`. Si es `null`,
 *   la imagen es decorativa (`alt=""`) y su contenedor lleva
 *   `aria-hidden="true"`.
 */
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

/**
 * Contrato exacto de `<img>` que aplicará la Fase 4:
 *
 * - `hero`: `.hero-bg` con `aria-hidden="true"`; `loading="eager"`,
 *   `fetchpriority="high"`, `decoding="async"`, `sizes="100vw"`,
 *   `alt=""` (decorativa, sin `data-alt-*`). Fondo a pantalla completa con
 *   `object-fit: cover; object-position: center`.
 * - `worship`: figura de «Qué creemos» en `#identidad`;
 *   `loading="lazy"`, `decoding="async"`,
 *   `sizes="(max-width: 900px) 100vw, 52vw"`;
 *   `alt={es.images.worshipAlt}` + `data-alt-es` / `data-alt-en`; recorte
 *   `aspect-ratio: 3 / 2; object-fit: cover; object-position: center`.
 * - `pastor`: figura de «Historia y liderazgo» en `#identidad`;
 *   `loading="lazy"`, `decoding="async"`,
 *   `sizes="(max-width: 900px) 100vw, 52vw"`;
 *   `alt={es.images.pastorAlt}` + `data-alt-es` / `data-alt-en`; recorte
 *   `aspect-ratio: 3 / 2; object-fit: cover; object-position: center 15%`.
 * - `entrance`: figura full-bleed al final de `#ministerios`;
 *   `loading="lazy"`, `decoding="async"`, `sizes="100vw"`;
 *   `alt={es.images.entranceAlt}` + `data-alt-es` / `data-alt-en`; recorte
 *   `21 / 9` en escritorio y `4 / 3` hasta 900 px, `object-fit: cover`.
 *
 * Todas las imágenes informativas reciben `width={img.width}` y
 * `height={img.height}` como atributos y su `alt` proviene siempre de
 * `content.ts`, nunca inventado en el componente.
 */
export const IMAGES = {
  hero: {
    src: withBase("/images/nosotros_20-1280w.webp"),
    srcset: srcsetWithBase(
      "/images/nosotros_20-640w.webp 640w, /images/nosotros_20-960w.webp 960w, /images/nosotros_20-1280w.webp 1280w, /images/nosotros_20-1600w.webp 1600w",
    ),
    sizes: "100vw",
    width: 1774,
    height: 887,
    loading: "eager",
    fetchpriority: "high",
    decoding: "async",
    altKey: null,
  },
  worship: {
    src: withBase("/images/nosotros_13-1280w.webp"),
    srcset: srcsetWithBase(
      "/images/nosotros_13-640w.webp 640w, /images/nosotros_13-960w.webp 960w, /images/nosotros_13-1280w.webp 1280w, /images/nosotros_13-1600w.webp 1600w",
    ),
    sizes: "(max-width: 900px) 100vw, 52vw",
    width: 1484,
    height: 1113,
    loading: "lazy",
    decoding: "async",
    altKey: "worshipAlt",
  },
  pastor: {
    src: withBase("/images/pastos_danilo_wife-1280w.webp"),
    srcset: srcsetWithBase(
      "/images/pastos_danilo_wife-640w.webp 640w, /images/pastos_danilo_wife-960w.webp 960w, /images/pastos_danilo_wife-1280w.webp 1280w, /images/pastos_danilo_wife-1600w.webp 1600w",
    ),
    sizes: "(max-width: 900px) 100vw, 52vw",
    width: 1356,
    height: 2048,
    loading: "lazy",
    decoding: "async",
    altKey: "pastorAlt",
  },
  entrance: {
    src: withBase("/images/nosotros_16-1280w.webp"),
    srcset: srcsetWithBase(
      "/images/nosotros_16-640w.webp 640w, /images/nosotros_16-960w.webp 960w, /images/nosotros_16-1280w.webp 1280w, /images/nosotros_16-1600w.webp 1600w",
    ),
    sizes: "100vw",
    width: 1484,
    height: 1113,
    loading: "lazy",
    decoding: "async",
    altKey: "entranceAlt",
  },
} as const satisfies Record<ImageKey, ResponsiveImage>;

/**
 * Logotipos oficiales (SVG `1024 × 1024` con margen interno, sin recortar).
 *
 * Uso en Fase 4:
 * - `color`: cabecera sobre fondo claro (`#f9fcfa`).
 * - `white`: footer oscuro (`#06100a`).
 * - `black`: reservado para contextos monocromáticos claros y favicon (Fase 6).
 *
 * Se renderizan como `<img>` decorativa (`alt=""` + `aria-hidden="true"`,
 * porque el enlace de marca ya tiene `aria-label`) con
 * `width="1024" height="1024"`; el tamaño visual se ajusta por CSS.
 */
export const LOGOS = {
  color: withBase("/logos/IBCE-COLOR.svg"),
  black: withBase("/logos/IBCE-BLACK.svg"),
  white: withBase("/logos/IBCE-WHITE.svg"),
} as const;
