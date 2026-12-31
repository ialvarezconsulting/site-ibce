# Spec — Fase 2: Diccionarios y datos centralizados

**Proyecto:** Sitio web IBCE (Astro) — `src/landing/`
**Fase:** 2 de 7 (`steps.md`)
**Depende de:** Fase 1 (`specs/fase-1-estructura-base.md`)
**Habilita:** Fases 3–6 (assets, componentes, interactividad, SEO)

---

## 1. Objetivo

Concentrar en un único módulo de datos todo el contenido visible, los `alt`, los `aria-label` y los metadatos en español e inglés, junto con las constantes institucionales compartidas:

1. `src/data/content.ts`: tipos y diccionarios completos `es` / `en` con todos los textos de la maqueta.
2. `src/data/site.ts`: identidad, coordenadas, dirección base, horarios y enlaces oficiales.
3. Contrato de atributos `data-es` / `data-en` que consumirán los componentes (Fase 4) y el script de idioma (Fase 5), sin `innerHTML` ni textos duplicados.
4. Validador sin dependencias que compruebe paridad de claves, ausencia de HTML embebido y URLs oficiales exactas.

**Fuentes de verdad:** `context/mock-up/landing/index.html` (solo lectura, por rangos), `context/mock-up/landing/paleta.md`, `context/iglesia-ibce.md`, `AGENTS.md`.
**Restricción:** no modificar ni borrar nada dentro de `context/`.

---

## 2. Alcance

### Dentro de alcance

- Crear `src/landing/src/data/site.ts` y `src/landing/src/data/content.ts` (y retirar `src/data/.gitkeep`).
- Crear `src/landing/scripts/validate-content.mjs` y el script npm `check:content` (solo Node, sin paquetes nuevos).
- Definir en `content.ts`:
  - `LANGS`, `Lang`, `DEFAULT_LANG`, `LANG_STORAGE_KEY`, `isLang`.
  - `Dictionary` (tipado explícito de todas las secciones).
  - `es`, `en`, `dictionaries` y `getDictionary`.
- Volcar en `es`/`en` todos los textos, `alt` y `aria-label` de la maqueta, más la `description` en inglés (ausente en la maqueta).
- Definir en `site.ts` las constantes compartidas (enlaces, coordenadas, dirección, horario, identidad).
- Consumo mínimo de verificación en `src/pages/index.astro`: pasar `es.meta.title` y `es.meta.description` a `BaseLayout` y usar `SITE.name` en el `h1` provisional.

### Fuera de alcance (fases posteriores)

- Copiar imágenes/logos o definir `srcset`/dimensiones (Fase 3).
- Componentes `Header`, `Hero`, `Identidad`, `Ministerios`, `ObraSocial`, `Footer` y sus estilos (Fase 4).
- Script cliente de idioma, `localStorage`, menú móvil y accesibilidad interactiva (Fase 5).
- Open Graph, favicon, JSON-LD, `hreflang` y verificación de enlaces en producción (Fase 6).
- Cambios visuales, de estilos globales o de `BaseLayout.astro`.

---

## 3. Arquitectura de datos

### 3.1 Archivos

```
src/landing/
├── scripts/
│   └── validate-content.mjs   # validación Node sin dependencias
└── src/
    ├── data/
    │   ├── site.ts            # constantes compartidas
    │   └── content.ts         # tipos + diccionarios es/en
    └── pages/
        └── index.astro        # consumo mínimo de meta y SITE.name
```

### 3.2 `site.ts` — constantes compartidas

Valores literales y `as const`; sin textos visibles salvo nombres propios institucionales:

```ts
export const SITE = {
  name: "Iglesia Bíblica Camino de Esperanza",
  shortName: "Camino de Esperanza",
  legalName: "Asociación Cristiana Camino de Esperanza",
  affiliation: "AIBC",
  leadPastor: "Bolívar Danilo Mejías Rojas",
  address: {
    locality: "Guayabo de Bagaces",
    region: "Guanacaste",
    country: "Costa Rica",
    countryCode: "CR",
  },
  geo: { lat: 10.7021264, lng: -85.2238343 },
} as const;

export const LINKS = {
  mapsPlace:
    "https://www.google.com/maps/place/Iglesia+B%C3%ADblica+Camino+de+Esperanza/@10.7016837,-85.2250672,17.71z/",
  mapsEmbed:
    "https://www.google.com/maps?q=10.7021264,-85.2238343&z=16&output=embed",
  mapsDirections:
    "https://www.google.com/maps/dir/?api=1&destination=10.7021264,-85.2238343",
  facebook: "https://www.facebook.com/IglesiaBiblicaCaminodeEsperanza",
  welcomeForm:
    "https://docs.google.com/forms/d/e/1FAIpQLScOfvXhiLUKsv11nsDPHeYaNmFvrRtczR_CFmcIkvU9SclyNw/viewform",
} as const;

export const MEETING_SCHEDULE = [
  { id: "sunday", time: "9:00 a.m.", children: true },
  { id: "wednesday", time: "7:00 p.m.", children: false },
] as const;

export type ScheduleId = (typeof MEETING_SCHEDULE)[number]["id"];
```

Reglas:

- Las URLs deben coincidir carácter por carácter con `AGENTS.md` (no usar la variante con `?usp=dialog` de `context/iglesia-ibce.md`).
- `MEETING_SCHEDULE` refleja: domingo 9:00 a.m. con niños y adolescentes (`children: true`); miércoles 7:00 p.m. oración sin servicio infantil (`children: false`).
- Prohibido añadir campos de teléfono, WhatsApp, correo o redes distintas de Facebook.
- Los textos de día/servicio viven en `content.ts` bajo `schedule` (indexados por `ScheduleId`), no aquí.

### 3.3 `content.ts` — tipos y diccionarios

```ts
import type { ScheduleId } from "./site";

export const LANGS = ["es", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "es";
export const LANG_STORAGE_KEY = "ibce-lang";

export function isLang(value: unknown): value is Lang {
  return value === "es" || value === "en";
}

export interface Dictionary {
  // ... esquema de la sección 3.4
}

export const es: Dictionary = { /* ... */ };
export const en: Dictionary = { /* ... */ };

export const dictionaries: Record<Lang, Dictionary> = { es, en };

export function getDictionary(lang: Lang): Dictionary {
  return dictionaries[lang];
}
```

Requisitos de tipado y contenido:

- `Dictionary` se declara de forma explícita (no inferido) para que TypeScript marque cualquier clave faltante o sobrante en `en` respecto a `es`.
- Todos los valores son `string` planos o estructuras de strings; **ningún valor contiene HTML** (`<br>`, `<strong>`, entidades, etc.).
- Sin valores vacíos ni placeholders `TODO`/`TBD`.
- Sin `enum` ni sintaxis TS no borrable en runtime (el validador importa los `.ts` con Node 24).

### 3.4 Esquema de claves (`Dictionary`)

```ts
interface Dictionary {
  meta: {
    title: string;
    description: string;
  };
  a11y: {
    skipToContent: string;
    brandLabel: string;
    navLabel: string;
    languageGroupLabel: string;
    switchToSpanish: string;
    switchToEnglish: string;
    heroTimesLabel: string;
  };
  actions: {
    welcomeCard: string;   // reutilizado en hero y footer
    directions: string;
    openInMaps: string;
  };
  nav: {
    identity: string;
    ministries: string;
    communityCare: string;
    visitUs: string;       // reutilizado en nav de escritorio y drawer
    menuToggle: string;
  };
  hero: {
    location: string;
    titleLine1: string;    // "Iglesia Bíblica" / "Camino de Esperanza"
    titleLine2: string;    // "Camino de Esperanza" / "Bible Church"
    lead: string;
    timesKicker: string;
  };
  schedule: Record<ScheduleId, { day: string; service: string }>;
  identity: {
    kicker: string;
    title: string;
    believe: {
      kicker: string;
      heading: string;
      body: string;
      values: string;
    };
    history: {
      kicker: string;
      heading: string;
      body: string;
      pastorLabel: string;   // "Pastor a cargo:" / "Lead pastor:"
      pastorSuffix: string;  // "al frente..." / "leading..."
    };
  };
  ministries: {
    kicker: string;
    title: string;
    items: {
      generations: { label: string; title: string; description: string };
      formation: { label: string; title: string; description: string };
      service: { label: string; title: string; description: string };
    };
  };
  communityCare: {
    kicker: string;
    title: string;
    lead: {
      beforeYears: string;
      years: string;                    // se renderiza en <strong>
      betweenYearsAndFamilies: string;
      families: string;                 // se renderiza en <strong>
      betweenFamiliesAndBags: string;
      bags: string;                     // se renderiza en <strong>
      afterBags: string;
    };
    partners: {
      doIt: { name: string; description: string };
      misionActivacion: { name: string; description: string };
      arbolDeVida: { name: string; description: string };
    };
  };
  footer: {
    quote: string;
    facebook: string;       // "Facebook" en ambos idiomas
    headings: {
      times: string;
      location: string;
      contact: string;
    };
    addressReference: string; // "500 metros sur y 50 metros este del EBAIS" / EN
    note: string;
    copyright: string;
    registration: string;
  };
  images: {
    worshipAlt: string;     // nosotros_13.jpg
    pastorAlt: string;      // pastos_danilo_wife.jpg
    entranceAlt: string;    // nosotros_16.jpg
  };
}
```

Cobertura obligatoria respecto de la maqueta:

| Sección de la maqueta | Claves |
|---|---|
| `<title>` y meta description | `meta.title`, `meta.description` (EN redactado en esta fase) |
| Skip link, marca, nav, selector de idioma, botón menú | `a11y.*`, `nav.*` |
| Hero (ubicación, título en 2 líneas, lead, CTAs, horarios) | `hero.*`, `schedule.*`, `actions.welcomeCard`, `actions.directions` |
| Identidad (cabecera, Qué creemos, valores, Historia y liderazgo, nota del pastor) | `identity.*` |
| Ministerios (cabecera y 3 filas) | `ministries.*` |
| Obra social (cabecera, lead con negritas, 3 alianzas) | `communityCare.*` |
| Footer (cita, horarios, dirección, enlace Maps, contacto, aviso, legales) | `footer.*`, `actions.welcomeCard`, `actions.openInMaps`, `SITE.*`, `LINKS.*` |
| `alt` de imágenes informativas | `images.*` (el fondo del hero es decorativo: `alt=""` + `aria-hidden`, sin clave) |

Notas de contenido:

- Copiar el texto aprobado de la maqueta sin reescribirlo; las cadenas en inglés existentes se conservan tal cual.
- `SITE.leadPastor` se muestra en la nota del pastor; el componente añade la coma y `identity.history.pastorSuffix`.
- Nombres propios de alianzas (`Fundación Do It`, `Misión Activación`, `Árbol de Vida`) y `Facebook` pueden tener el mismo valor en `es` y `en`, pero viven en el diccionario.
- `meta.description` en inglés es la única cadena nueva: traducir la descripción española de la maqueta sin añadir datos (horarios y ubicación).
- Las fotos reales de obra social siguen pendientes; cuando se incorporen (Fases 3–4) se añadirán sus claves de `alt` en `images` para ambos idiomas.

---

## 4. Contrato con componentes y script de idioma

Los componentes de la Fase 4 renderizan en servidor el español y adjuntan los atributos para la Fase 5. El script de la Fase 5 **solo** intercambiará texto y atributos; no importará el diccionario ni construirá HTML.

| Contenido | Render en componente (Fase 4) | Intercambio (Fase 5) |
|---|---|---|
| Texto visible | `data-es={es.ruta} data-en={en.ruta}` y texto español como hijo | `el.textContent = el.dataset[lang]` |
| `alt` de imagen informativa | `alt={es.images.x} data-alt-es={es.images.x} data-alt-en={en.images.x}` | `img.alt = img.dataset[...]` |
| `aria-label` | `aria-label={es.a11y.x} data-aria-es={es.a11y.x} data-aria-en={en.a11y.x}` | `setAttribute("aria-label", ...)` |
| `<title>` | `data-es={es.meta.title} data-en={en.meta.title}` con texto inicial español | `document.title = ...` usando los datos del `<title>` |
| `<meta name="description">` | valor inicial `es.meta.description` desde `BaseLayout` | actualización con `en.meta.description` |
| Imagen decorativa (hero) | `alt=""` y contenedor `aria-hidden="true"` | sin cambios |

Reglas específicas:

- **Título del hero:** dos `<span>` (uno por línea) con `data-es`/`data-en` separados por `<br />` real en el marcado; nunca `<br>` dentro del string.
- **Lead de obra social:** siete nodos en orden (`span`/`strong`) con `data-es`/`data-en`; los tramos `years`, `families` y `bags` se renderizan en `<strong>`. Nunca `innerHTML`.
- **Reutilización:** `actions.welcomeCard` se usa en hero y footer; `nav.*` en nav de escritorio y drawer; horas (`9:00 a.m.`, `7:00 p.m.`) y días se componen desde `MEETING_SCHEDULE` + `schedule[id].day`.
- **Sin duplicar copy:** los componentes no contienen literales en español/inglés; solo `SITE.*` y `LINKS.*` como valores no traducibles.
- **Sin JavaScript:** la página sigue siendo completa en español (`<html lang="es">`, `DEFAULT_LANG`).
- `LANG_STORAGE_KEY` se exporta desde `content.ts` para que la Fase 5 use exactamente `ibce-lang`; `isLang` valida el valor leído de `localStorage`.

Consumo mínimo en `src/pages/index.astro` (sin tocar estilos ni estructura):

```astro
---
import BaseLayout from "../layouts/BaseLayout.astro";
import { es } from "../data/content";
import { SITE } from "../data/site";
---

<BaseLayout title={es.meta.title} description={es.meta.description}>
  <main id="contenido" class="container">
    <h1>{SITE.name}</h1>
  </main>
</BaseLayout>
```

---

## 5. Validador `scripts/validate-content.mjs`

Script Node (sin dependencias, aprovechando el soporte de TypeScript de Node 24) que importa `content.ts` y `site.ts` y falla con código de salida distinto de 0 si:

1. Las rutas de claves de `es` y `en` no coinciden (incluye longitud de arrays/objetos).
2. Existe algún string vacío o con HTML (`/<[a-z/][^>]*>/i`) o `innerHTML`.
3. `LINKS` no coincide exactamente con las cinco URLs oficiales de `AGENTS.md`.
4. `MEETING_SCHEDULE` no contiene exactamente domingo `9:00 a.m.` con `children: true` y miércoles `7:00 p.m.` con `children: false`.
5. Aparecen patrones prohibidos de contacto en cualquier cadena (`tel:`, `mailto:`, `whatsapp`, correo con `@`).

Añadir en `src/landing/package.json`: `"check:content": "node scripts/validate-content.mjs"`.

---

## 6. Criterios de aceptación

1. Existen `src/data/site.ts` y `src/data/content.ts`; `src/data/.gitkeep` ya no es necesario.
2. `content.ts` exporta `LANGS`, `Lang`, `DEFAULT_LANG`, `LANG_STORAGE_KEY`, `isLang`, `Dictionary`, `es`, `en`, `dictionaries` y `getDictionary`; `Dictionary` es explícito y ambos diccionarios están anotados con él.
3. Toda clave de `Dictionary` existe en `es` y `en` con el mismo tipo; no hay strings vacíos ni HTML embebido.
4. Todos los textos visibles, `alt`, `aria-label` y metadatos de la maqueta están cubiertos, más la `description` en inglés.
5. `site.ts` contiene identidad, dirección, coordenadas `10.7021264, -85.2238343`, horario con `children` y las cinco URLs oficiales exactas; no hay campos de teléfono, WhatsApp ni correo.
6. El contrato `data-es` / `data-en`, `data-alt-es` / `data-alt-en`, `data-aria-es` / `data-aria-en` está documentado y el título del hero y el lead de obra social están divididos en nodos (cero `innerHTML`).
7. `index.astro` pasa `es.meta.title` y `es.meta.description` a `BaseLayout` y usa `SITE.name` en el `h1` provisional, sin cambios visuales.
8. `npm run check:content` y `npm run build` finalizan sin errores dentro de `src/landing/`.
9. No se añadieron dependencias npm, no se modificó `context/` y no hay imports ni rutas hacia `context/` en el código.

---

## 7. Verificación

```powershell
cd src/landing
npm run check:content
npm run build
```

Comprobaciones complementarias:

```powershell
# Sin HTML embebido ni contacto prohibido en los datos
Select-String -Path src/data/*.ts -Pattern '<br|<strong|innerHTML|tel:|mailto:|whatsapp'

# context/ intacto
git status --short context
```

Resultado esperado: el primer comando no devuelve coincidencias; el segundo no muestra cambios en `context/`; `dist/index.html` conserva `es.meta.title` y `es.meta.description` como metadatos iniciales.

---

## 8. Riesgos y decisiones

- **HTML en textos:** la maqueta usaba `innerHTML` para `<br>` y `<strong>`. Se elimina dividiendo el título del hero en dos líneas y el lead de obra social en siete segmentos; la Fase 5 usará `textContent`.
- **Descripción en inglés:** la maqueta no la incluye. Se redacta su traducción en esta fase y se valida que no agregue datos nuevos.
- **URL de Google Forms:** `context/iglesia-ibce.md` incluye `?usp=dialog`, pero `AGENTS.md` fija la URL sin ese parámetro. Se usa la de `AGENTS.md` y el validador la protege.
- **Miércoles sin servicio infantil:** está en `AGENTS.md` e `iglesia-ibce.md`, pero la maqueta solo muestra «Servicio de oración». Se registra en `MEETING_SCHEDULE` (`children: false`); si luego se decide mostrarlo como nota visible, se añade en `es` y `en` en una revisión de copy, no silenciosamente en esta fase.
- **Doble atributo `data-es`/`data-en`:** duplica cadenas en el HTML, pero evita dos DOM y coincide con el enfoque recomendado en `steps.md`; el script de la Fase 5 no necesita cargar el diccionario en cliente.
- **Validador con Node 24:** el entorno usa Node v24.20.0, que ejecuta `.ts` sin compilador. Si se usara una versión anterior de Node, `check:content` sería el único paso afectado; el build de Astro no depende de él.
- **Fotos de obra social pendientes:** hasta recibir originales, `images` cubre solo las tres fotos informativas actuales; las nuevas claves de `alt` se añadirán junto con los assets.
