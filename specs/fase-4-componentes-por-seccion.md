# Spec — Fase 4: Componentes por sección

**Proyecto:** Sitio web IBCE (Astro) — `src/landing/`
**Fase:** 4 de 7 (`steps.md`)
**Depende de:** Fase 1 (`specs/fase-1-estructura-base.md`) — tokens, reglas base y `BaseLayout.astro`; Fase 2 (`specs/fase-2-diccionarios-y-datos.md`) — `content.ts`, `site.ts` y contrato `data-es`/`data-en`, `data-alt-*`, `data-aria-*`; Fase 3 (`specs/fase-3-assets-e-imagenes.md`) — `assets.ts`, 12 WebP y 3 SVG en `public/`
**Habilita:** Fases 5–7 (script de idioma y menú móvil, SEO y verificación final)

---

## 1. Objetivo

Construir el marcado y los estilos de las seis secciones de la maqueta como componentes Astro que consumen los diccionarios y assets tipados ya existentes:

1. Crear `Header.astro`, `Hero.astro`, `Identidad.astro`, `Ministerios.astro`, `ObraSocial.astro` y `Footer.astro` en `src/landing/src/components/`.
2. Reproducir la estructura, clases, identificadores y estilos de la maqueta (Propuesta 05), con CSS acotado (`<style>` de Astro) por componente y sin tocar `global.css`.
3. Renderizar en servidor el español inicial y adjuntar `data-es`/`data-en`, `data-alt-*` y `data-aria-*` para que la Fase 5 solo intercambie texto y atributos.
4. Integrar los seis componentes en `src/pages/index.astro`, retirar `src/components/.gitkeep` y aplicar el contrato de imágenes de la Fase 3.
5. Dejar los ganchos estáticos del selector de idioma y del menú móvil (sin JavaScript) y documentar el espacio reservado para las fotos reales pendientes de obra social.

**Fuentes de verdad:** `context/mock-up/landing/index.html` (solo lectura, por rangos), `context/mock-up/landing/paleta.md`, `context/iglesia-ibce.md`, `AGENTS.md`, `specs/fase-2-diccionarios-y-datos.md`, `specs/fase-3-assets-e-imagenes.md`.
**Restricción:** no modificar, mover ni borrar nada dentro de `context/`.

---

## 2. Alcance

### Dentro de alcance

- Crear los seis componentes en `src/landing/src/components/` y eliminar `src/landing/src/components/.gitkeep`.
- Actualizar `src/landing/src/pages/index.astro` para componer skip link, `Header`, `main#inicio` (Hero, Identidad, Ministerios, ObraSocial) y `Footer`.
- Portar a `<style>` acotado de cada componente las reglas de la maqueta indicadas en la sección 3.5, con los ajustes de logotipo y separador de idioma descritos.
- Consumir exclusivamente `content.ts`, `site.ts` y `assets.ts` para textos, enlaces, horarios, imágenes y logos.
- Aplicar el contrato completo de `<img>` de la Fase 3 (hero decorativo y tres imágenes informativas) y de los logos SVG.
- Dejar el marcado estático listo para la Fase 5: `data-lang`, `aria-pressed` inicial, `aria-expanded="false"`, `aria-controls="mobile-drawer"`, `#mobile-drawer` y `.is-open` como clase de apertura.

### Fuera de alcance (fases posteriores)

- Script de idioma, lectura/escritura de `localStorage` (`ibce-lang`), intercambio de textos/`alt`/`aria-label`/`document.title` y actualización de `<meta name="description">` (Fase 5).
- Lógica JavaScript del menú móvil: clic en botón, cierre al seleccionar enlace, tecla `Escape` y foco (Fase 5).
- Modificar `BaseLayout.astro`, `global.css`, `content.ts`, `site.ts` o `assets.ts`; añadir el atributo `data-es`/`data-en` al `<title>` o la meta description dinámica (Fases 5–6).
- Open Graph, favicon, JSON-LD y `hreflang` (Fase 6).
- Añadir fotos reales de obra social ni claves `alt` nuevas: no hay originales aprobados; solo se documenta el punto de inserción.
- Añadir dependencias npm, scripts de cliente o nuevos validadores.

---

## 3. Arquitectura y contratos de componentes

### 3.1 Árbol de archivos resultante

```
src/landing/src/
├── components/
│   ├── Header.astro        # nuevo
│   ├── Hero.astro          # nuevo
│   ├── Identidad.astro     # nuevo
│   ├── Ministerios.astro   # nuevo
│   ├── ObraSocial.astro    # nuevo
│   └── Footer.astro        # nuevo
├── data/
│   ├── assets.ts           # sin cambios
│   ├── content.ts          # sin cambios
│   └── site.ts             # sin cambios
├── layouts/
│   └── BaseLayout.astro    # sin cambios
├── styles/
│   └── global.css          # sin cambios
└── pages/
    └── index.astro         # compone la página completa
```

### 3.2 Reglas generales de renderizado

- **Idioma en servidor:** el contenido inicial es español (`DEFAULT_LANG`). Cada nodo de texto traducible lleva `data-es={es.ruta} data-en={en.ruta}` y como hijo `{es.ruta}`. El texto se escribe una sola vez en el marcado (no se duplica a mano el literal).
- **Cero literales de copy:** los componentes no contienen textos visibles en español ni inglés; todo sale de `content.ts`. Solo `SITE.*` (nombres propios, dirección) y los tiempos `MEETING_SCHEDULE[i].time` se usan como valores no traducibles.
- **`aria-label`:** `aria-label={es.a11y.x} data-aria-es={es.a11y.x} data-aria-en={en.a11y.x}`.
- **`alt` informativo:** desde `IMAGES.<clave>` y `content.ts`: `alt={es.images[altKey]} data-alt-es={es.images[altKey]} data-alt-en={en.images[altKey]}`.
- **Enlaces externos:** todos usan `LINKS.*`, `target="_blank"` y `rel="noopener noreferrer"`. Prohibido escribir URLs a mano, `tel:`, `mailto:`, WhatsApp o correo.
- **Sin `innerHTML`:** los textos compuestos se construyen con nodos hermanos (`span`, `strong`, `br`) y espacios explícitos `{" "}` donde haga falta.
- **Sin JavaScript:** ningún componente incluye `<script>` en esta fase.
- **Cabeceras:** un único `<h1>` en `Hero`; un `<h2>` por sección (`Identidad`, `Ministerios`, `ObraSocial`); `<h3>` internos (filas de Identidad y columnas del Footer), como en la maqueta.
- **Clases e IDs:** se conservan exactamente los de la maqueta (`site-header`, `header-inner`, `mobile-drawer`, `hero-bg`, `editorial-row--reverse`, `fullbleed-media`, `site-footer`, etc.) y los anclajes `#inicio`, `#identidad`, `#ministerios`, `#obra-social`, `#contacto`.

### 3.3 `Header.astro`

Imports: `es, en` de `../data/content`; `SITE` de `../data/site`; `LOGOS` de `../data/assets`.

| Elemento | Marcado / atributos | Datos |
|---|---|---|
| `<header>` | `class="site-header"` | — |
| Contenedor | `<div class="container header-inner">` | — |
| Enlace de marca | `<a class="brand" href="#inicio" aria-label={es.a11y.brandLabel} data-aria-es={es.a11y.brandLabel} data-aria-en={en.a11y.brandLabel}>` | `a11y.brandLabel` |
| Logo cabecera | `<img class="brand-logo" src={LOGOS.color} alt="" aria-hidden="true" width="1024" height="1024" decoding="async" />` | `LOGOS.color` |
| Nombre visible | `<span class="brand-name">{SITE.shortName}</span>` | `SITE.shortName` (no traducible; en la maqueta tampoco cambia) |
| Grupo derecho | `<div class="nav-group">` | — |
| Nav escritorio | `<nav class="site-nav" aria-label={es.a11y.navLabel} data-aria-es={es.a11y.navLabel} data-aria-en={en.a11y.navLabel}>` | `a11y.navLabel` |
| Enlaces nav | 4 `<a>` con `href` `#identidad`, `#ministerios`, `#obra-social`, `#contacto` y claves `nav.identity`, `nav.ministries`, `nav.communityCare`, `nav.visitUs` (`data-es`/`data-en` + texto es) | `nav.*` |
| Selector idioma | `<div class="lang-toggle" role="group" aria-label={es.a11y.languageGroupLabel} data-aria-es={es.a11y.languageGroupLabel} data-aria-en={en.a11y.languageGroupLabel}>` | `a11y.languageGroupLabel` |
| Botón ES | `<button class="lang-btn" type="button" data-lang="es" aria-pressed="true" aria-label={es.a11y.switchToSpanish}>ES</button>` | `a11y.switchToSpanish` (etiqueta fija en español; no lleva `data-aria`) |
| Separador | `<span class="lang-sep" aria-hidden="true">/</span>` (sin `style` inline) | — |
| Botón EN | `<button class="lang-btn" type="button" data-lang="en" aria-pressed="false" aria-label={es.a11y.switchToEnglish}>EN</button>` | `a11y.switchToEnglish` (idéntico en `es`/`en`; no lleva `data-aria`) |
| Botón menú | `<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-drawer" data-es={es.nav.menuToggle} data-en={en.nav.menuToggle}>{es.nav.menuToggle}</button>` | `nav.menuToggle` |
| Drawer | `<div class="container mobile-drawer" id="mobile-drawer">` con los mismos 4 enlaces y claves que `.site-nav` | `nav.*` |

- El drawer se renderiza cerrado (`display: none`); la Fase 5 alternará `.is-open` y `aria-expanded`.
- La Fase 4 **no** implementa clics, `localStorage` ni `Escape`; solo deja los atributos y clases anteriores.

### 3.4 `Hero.astro`

Imports: `es, en` de `../data/content`; `LINKS, MEETING_SCHEDULE` de `../data/site`; `IMAGES` de `../data/assets`.

```astro
<section class="hero">
  <div class="hero-bg" aria-hidden="true">
    <img
      src={IMAGES.hero.src}
      srcset={IMAGES.hero.srcset}
      sizes={IMAGES.hero.sizes}
      width={IMAGES.hero.width}
      height={IMAGES.hero.height}
      loading={IMAGES.hero.loading}
      fetchpriority={IMAGES.hero.fetchpriority}
      decoding={IMAGES.hero.decoding}
      alt=""
    />
  </div>
  <div class="container">
    <div class="hero-grid">
      <div>
        <p class="hero-location" data-es={es.hero.location} data-en={en.hero.location}>{es.hero.location}</p>
        <h1>
          <span data-es={es.hero.titleLine1} data-en={en.hero.titleLine1}>{es.hero.titleLine1}</span><br />
          <span data-es={es.hero.titleLine2} data-en={en.hero.titleLine2}>{es.hero.titleLine2}</span>
        </h1>
        <p class="hero-lead" data-es={es.hero.lead} data-en={en.hero.lead}>{es.hero.lead}</p>
        <div class="hero-actions">
          <a class="btn-primary" href={LINKS.welcomeForm} target="_blank" rel="noopener noreferrer"
            data-es={es.actions.welcomeCard} data-en={en.actions.welcomeCard}>{es.actions.welcomeCard}</a>
          <a class="link-underlined" href={LINKS.mapsDirections} target="_blank" rel="noopener noreferrer"
            data-es={es.actions.directions} data-en={en.actions.directions}>{es.actions.directions}</a>
        </div>
      </div>

      <aside class="hero-times" aria-label={es.a11y.heroTimesLabel}
        data-aria-es={es.a11y.heroTimesLabel} data-aria-en={en.a11y.heroTimesLabel}>
        <p class="section-kicker" data-es={es.hero.timesKicker} data-en={en.hero.timesKicker}>{es.hero.timesKicker}</p>
        {MEETING_SCHEDULE.map((slot) => (
          <div class="time-row">
            <span class="time-day" data-es={es.schedule[slot.id].day} data-en={en.schedule[slot.id].day}>
              {es.schedule[slot.id].day}
            </span>
            <div class="time-meta">
              <strong>{slot.time}</strong>
              <span data-es={es.schedule[slot.id].service} data-en={en.schedule[slot.id].service}>
                {es.schedule[slot.id].service}
              </span>
            </div>
          </div>
        ))}
      </aside>
    </div>
  </div>
</section>
```

- `slot.time` (`9:00 a.m.` / `7:00 p.m.`) es igual en ambos idiomas y se imprime desde `MEETING_SCHEDULE`; los días y servicios salen de `schedule`.
- El `h1` usa dos `<span>` separados por `<br />` real; nunca un string con `<br>`.
- El hero es el único bloque con `fetchpriority="high"` y `loading="eager"`.

### 3.5 `Identidad.astro`

Imports: `es, en`; `IMAGES`; `SITE` (para `SITE.leadPastor`).

- `<section class="section" id="identidad">`
- `<div class="container">` → `<div class="section-header">` con `p.section-kicker` (`identity.kicker`) y `h2.section-title` (`identity.title`).
- `<div class="editorial-rows">` con dos `<article>`:
  1. `article.editorial-row`:
     - `div.col-block` → `p.section-kicker` (`identity.believe.kicker`), `h3` (`identity.believe.heading`), `p` (`identity.believe.body`), `p.values-line` (`identity.believe.values`).
     - `figure.editorial-media` → `<img>` de `IMAGES.worship` con `src`, `srcset`, `sizes`, `width`, `height`, `loading`, `decoding`, `alt={es.images.worshipAlt}`, `data-alt-es={es.images.worshipAlt}`, `data-alt-en={en.images.worshipAlt}`.
  2. `article.editorial-row.editorial-row--reverse`:
     - `div.col-block` → `p.section-kicker` (`identity.history.kicker`), `h3` (`identity.history.heading`), `p` (`identity.history.body`), y `p.pastor-note` con:
       ```astro
       <strong data-es={es.identity.history.pastorLabel} data-en={en.identity.history.pastorLabel}>
         {es.identity.history.pastorLabel}
       </strong>{" "}
       {SITE.leadPastor},{" "}
       <span data-es={es.identity.history.pastorSuffix} data-en={en.identity.history.pastorSuffix}>
         {es.identity.history.pastorSuffix}
       </span>
       ```
     - `figure.editorial-media.editorial-media--portrait-focus` → `<img>` de `IMAGES.pastor` con el mismo contrato y `alt`/`data-alt-*` desde `images.pastorAlt`.
- Ambas imágenes son `loading="lazy"`, `decoding="async"`, sin `fetchpriority`, con los atributos de `IMAGES.*`.

### 3.6 `Ministerios.astro`

Imports: `es, en`; `IMAGES`.

- `<section class="section" id="ministerios">` → `<div class="container">` → `.section-header` con `ministries.kicker` y `ministries.title`.
- `<ul class="index-list">` con tres `<li class="index-item">` en orden `generations`, `formation`, `service`. Cada uno:
  - `<span class="index-label" data-es={...label} data-en={...label}>{es...label}</span>`
  - `<div class="index-body">` → `<strong data-es={...title} data-en={...title}>{es...title}</strong>` + `<p data-es={...description} data-en={...description}>{es...description}</p>`
- Fuera del `.container`, al final de la sección: `<figure class="fullbleed-media"><div class="fullbleed-photo"><img ... /></div></figure>` con `IMAGES.entrance` (`src`, `srcset`, `sizes="100vw"`, `width`, `height`, `loading="lazy"`, `decoding="async"`, `alt={es.images.entranceAlt}`, `data-alt-es`, `data-alt-en`).
- **Decisión:** `nosotros_16` (`IMAGES.entrance` / `entranceAlt`) permanece como full-bleed al final de Ministerios, igual que la maqueta y la Fase 3; no se mueve a Obra social.

### 3.7 `ObraSocial.astro`

Imports: `es, en`.

- `<section class="section" id="obra-social">` → `<div class="container">` → `.section-header` con `communityCare.kicker` y `communityCare.title`.
- `p.care-lead` con **siete nodos en orden** (`span`, `strong`, `span`, `strong`, `span`, `strong`, `span`) y espacios explícitos `{" "}` entre ellos:
  `beforeYears`, `years` (`<strong>`), `betweenYearsAndFamilies`, `families` (`<strong>`), `betweenFamiliesAndBags`, `bags` (`<strong>`), `afterBags`. Cada uno con `data-es`/`data-en` y texto es.
- `<ul class="index-list">` con tres `<li class="index-item">` en orden `doIt`, `misionActivacion`, `arbolDeVida`:
  - `<span class="index-label" data-es={partner.name} data-en={partner.name}>{es...name}</span>` (los nombres propios pueden coincidir en `es`/`en`, pero se emiten desde el diccionario).
  - `<div class="index-body">` → `<p data-es={partner.description} data-en={partner.description}>{es...description}</p>`.
- **Fotos de obra social:** no se inventan imágenes ni placeholders visibles. Dejar en el componente un comentario Astro en el punto donde se insertará el bloque fotográfico:
  `{/* Fotos reales de obra social pendientes de originales aprobados (entrega de alimentos/sillas). Añadir variantes en public/images, claves de alt en es/en, entrada en IMAGES y aquí el par asimétrico. */}`
  No se añade `<img>` ni CSS de par fotográfico hasta que existan originales.

### 3.8 `Footer.astro`

Imports: `es, en`; `SITE, LINKS, MEETING_SCHEDULE`; `LOGOS`.

- `<footer class="site-footer" id="contacto">` → `<div class="container">` → `<div class="footer-grid">` con cuatro columnas:
  1. **Marca y cita:** `<a class="footer-brand" href="#inicio">` (sin `aria-label`; nombre accesible desde el texto visible) con `<img class="footer-logo" src={LOGOS.white} alt="" aria-hidden="true" width="1024" height="1024" decoding="async" />` y `<span>{SITE.shortName}</span>`; debajo `p.footer-quote` con `footer.quote` (`data-es`/`data-en`).
  2. **Horarios:** `h3.footer-heading` (`footer.headings.times`), `ul.footer-list` con una `<li>` por `MEETING_SCHEDULE`:
     ```astro
     <li>
       <span><span data-es={es.schedule[slot.id].day} data-en={en.schedule[slot.id].day}>{es.schedule[slot.id].day}</span>{`, ${slot.time}`}</span>
       <span class="muted" data-es={es.schedule[slot.id].service} data-en={en.schedule[slot.id].service}>{es.schedule[slot.id].service}</span>
     </li>
     ```
     (Resultado: «Domingos, 9:00 a.m.» / «Sundays, 9:00 a.m.» sin claves nuevas en el diccionario.)
  3. **Dirección:** `h3.footer-heading` (`footer.headings.location`), `ul.footer-list` con:
     - `<li>{SITE.address.locality}<br />{SITE.address.region}, {SITE.address.country}<span class="muted" data-es={es.footer.addressReference} data-en={en.footer.addressReference}>{es.footer.addressReference}</span></li>`
     - `<li><a href={LINKS.mapsPlace} target="_blank" rel="noopener noreferrer" data-es={es.actions.openInMaps} data-en={en.actions.openInMaps}>{es.actions.openInMaps}</a></li>`
  4. **Contacto:** `h3.footer-heading` (`footer.headings.contact`), `ul.footer-list` con:
     - `<li><a href={LINKS.facebook} target="_blank" rel="noopener noreferrer" data-es={es.footer.facebook} data-en={en.footer.facebook}>{es.footer.facebook}</a></li>`
     - `<li><a href={LINKS.welcomeForm} target="_blank" rel="noopener noreferrer" data-es={es.actions.welcomeCard} data-en={en.actions.welcomeCard}>{es.actions.welcomeCard}</a></li>`
     - Después de la lista: `p.footer-note` con `footer.note` (`data-es`/`data-en`).
- `.footer-bottom` con dos `<span>`: `footer.copyright` y `footer.registration` (`data-es`/`data-en`).
- Sin teléfono, WhatsApp, correo ni otras redes.

### 3.9 `src/pages/index.astro`

```astro
---
import BaseLayout from "../layouts/BaseLayout.astro";
import Header from "../components/Header.astro";
import Hero from "../components/Hero.astro";
import Identidad from "../components/Identidad.astro";
import Ministerios from "../components/Ministerios.astro";
import ObraSocial from "../components/ObraSocial.astro";
import Footer from "../components/Footer.astro";
import { es, en } from "../data/content";
---

<BaseLayout title={es.meta.title} description={es.meta.description}>
  <a
    class="skip-link"
    href="#inicio"
    data-es={es.a11y.skipToContent}
    data-en={en.a11y.skipToContent}
  >{es.a11y.skipToContent}</a>
  <Header />
  <main id="inicio">
    <Hero />
    <Identidad />
    <Ministerios />
    <ObraSocial />
  </main>
  <Footer />
</BaseLayout>
```

- El skip link pasa de `#contenido` a `#inicio` (igual que la maqueta) y `<main>` usa `id="inicio"`; ya no se usa el `h1` provisional.
- `BaseLayout` no se modifica: sigue recibiendo `es.meta.title` y `es.meta.description`.

### 3.10 Estilos por componente

Cada componente incluye un `<style>` propio (Astro lo acota con su atributo de scope). Se portan literalmente de `context/mock-up/landing/index.html`, sin `box-shadow` ni degradados y usando los tokens de `global.css`:

| Componente | Reglas de la maqueta (líneas de referencia) | Ajustes obligatorios |
|---|---|---|
| `Header.astro` | Header: líneas 109–238; responsive 725–747 (`.site-nav`, `.lang-toggle`, `.menu-toggle`, `.nav-group`) | Sustituir `.brand svg` por `.brand-logo`; añadir `.brand-logo { width: 3.5rem; height: 3.5rem; flex-shrink: 0; margin: -0.875rem; object-fit: contain; }` para compensar el margen interno del SVG y dejar ~28 px visuales; añadir `.lang-sep { color: var(--ink-muted); }` en lugar del `style` inline. |
| `Hero.astro` | Etiquetas/botones: 240–293; Hero: 295–403; responsive 699–704 (`.hero-grid`) | Ninguno; conservar el override `#754e32` para `.hero-location` y `.hero-times .section-kicker`. |
| `Identidad.astro` | Secciones: 405–426; Identidad: 428–524; responsive 699–713 | Ninguno. |
| `Ministerios.astro` | Secciones: 405–426; lista: 526–558; full-bleed: 572–591; responsive 699–704 y 719–747 (`.fullbleed-photo img`, `.index-item`) | Incluir también `.section-header`, `.section-title`, `.section-kicker` y `.index-*` porque el CSS es acotado por componente. |
| `ObraSocial.astro` | Secciones: 405–426; `.index-*`: 526–558; `.care-lead`: 560–570; responsive 744–747 (`.index-item`) | Incluir `.section-header`, `.section-title`, `.section-kicker` y `.index-*`. |
| `Footer.astro` | Footer: 593–696; responsive 715–717 y 749–751 (`.footer-grid`) | Sustituir `.footer-brand svg` por `.footer-logo` con el mismo tamaño compensado `width: 3.5rem; height: 3.5rem; margin: -0.875rem; object-fit: contain;` (el SVG blanco ya trae su color). |

Reglas de contraste que deben cumplirse en el CSS resultante:

- Texto sobre `--primary` (`#56bb7c`) siempre `--ink` (`#06100a`); jamás `#f9fcfa`/blanco.
- `.section-kicker`, `.hero-location` (fuera del hero) y `.index-label` en `--accent-ink` (`#8c6142`); dentro del hero, `#754e32`.
- `.footer-heading` en `--accent` (`#c69673`) solo sobre el footer oscuro; texto del footer en `--bg` / `--footer-muted`.
- `--accent` solo en líneas `1px`, bordes decorativos y encabezados del footer.
- `font-variant-numeric: tabular-nums` en `.time-row`, `.time-meta` y `.index-label` según la maqueta.
- No añadir animaciones nuevas; las transiciones existentes (`color`, `background-color`, `border-color`, `text-decoration-color`) ya quedan cubiertas por `prefers-reduced-motion` en `global.css`.

---

## 4. Contrato con la Fase 5

- **Selector de idioma:** botones `.lang-btn[data-lang="es"|"en"]` con `aria-pressed` inicial correcto; nodos traducibles con `data-es`/`data-en`; imágenes con `data-alt-es`/`data-alt-en`; `aria-label` con `data-aria-es`/`data-aria-en`. El script de la Fase 5 debe usar `textContent`, nunca `innerHTML`.
- **Título del hero:** al ser dos `<span>` con `data-es`/`data-en` separados por `<br />`, el intercambio de idioma conserva el salto de línea sin tocar el `<br>`.
- **Menú móvil:** `.menu-toggle` (`aria-expanded`, `aria-controls="mobile-drawer"`) y `#mobile-drawer`; abrir/cerrar alternando `.is-open` y `aria-expanded`; cerrar al pulsar un enlace y con `Escape`.
- **Datos compuestos:** el script no necesita recomponer días, horas ni tramos del lead; cada nodo hoja ya tiene sus atributos `data-es`/`data-en`.
- **`<title>` y meta description:** fuera de alcance aquí; `BaseLayout` sigue emitiendo el título y la descripción en español hasta las Fases 5–6.

---

## 5. Criterios de aceptación

1. Existen `Header.astro`, `Hero.astro`, `Identidad.astro`, `Ministerios.astro`, `ObraSocial.astro` y `Footer.astro` en `src/landing/src/components/`, y `src/components/.gitkeep` fue retirado.
2. `src/pages/index.astro` renderiza en orden: skip link a `#inicio`, `Header`, `main#inicio` con `Hero`, `Identidad`, `Ministerios`, `ObraSocial`, y `Footer#contacto`; no queda el `h1` provisional.
3. El HTML generado contiene los IDs `inicio`, `identidad`, `ministerios`, `obra-social`, `contacto` y `mobile-drawer`, y las clases clave de la maqueta (`site-header`, `hero-bg`, `editorial-row--reverse`, `fullbleed-media`, `site-footer`, etc.).
4. Todos los textos visibles, `alt` y `aria-label` provienen de `content.ts`/`SITE`; cada nodo traducible lleva `data-es` y `data-en` con el español como contenido inicial. No hay literales de copy ni HTML embebido en strings; el título del hero son dos `<span>` con `<br />`; el lead de obra social tiene siete nodos con tres `<strong>`; horarios y días se componen desde `MEETING_SCHEDULE` + `schedule`.
5. Las cuatro imágenes usan `IMAGES.*` con `src`, `srcset`, `sizes`, `width`, `height`, `loading`, `decoding` (y `fetchpriority="high"` solo en el hero), `alt=""` + contenedor `aria-hidden="true"` en el hero, y `alt` + `data-alt-es`/`data-alt-en` en las tres informativas; los logos usan `LOGOS.color` (cabecera) y `LOGOS.white` (footer) con `alt=""`, `aria-hidden="true"`, `width="1024"` y `height="1024"`. No hay rutas hacia `context/` ni a galería original.
6. Todos los enlaces externos usan `LINKS.*` con `target="_blank"` y `rel="noopener noreferrer"`; no aparecen URLs escritas a mano, ni `tel:`, `mailto:`, WhatsApp, correo o redes distintas de Facebook.
7. `Header` expone los ganchos estáticos del selector de idioma y del menú móvil (`data-lang`, `aria-pressed`, `aria-expanded="false"`, `aria-controls="mobile-drawer"`, `#mobile-drawer`, `.lang-btn`, `.menu-toggle`) sin incluir `<script>` en ningún componente.
8. Los estilos están en `<style>` acotados por componente, sin modificar `global.css` ni `BaseLayout.astro`; no hay `box-shadow` ni degradados; el texto sobre `#56bb7c` es `#06100a`; el acento en texto claro es `#8c6142` (y `#754e32` en el hero); el footer usa fondo `#06100a`, texto `#f9fcfa` y acentos `#c69673`.
9. `ObraSocial` no incluye fotos ni placeholders visibles y conserva documentado el punto de inserción de fotos reales; `IMAGES.entrance` (`nosotros_16`) sigue como full-bleed al final de `Ministerios`.
10. `npm run check:content`, `npm run check:assets` y `npm run build` finalizan sin errores dentro de `src/landing/`; `dist/index.html` contiene los IDs, atributos `data-*`, `srcset` WebP y enlaces oficiales esperados.
11. `context/` permanece intacto (`git status --short context` vacío); `content.ts`, `site.ts`, `assets.ts`, `BaseLayout.astro` y `global.css` no tienen cambios; no se añadieron dependencias npm.

---

## 6. Verificación

```powershell
cd src/landing
npm run check:content
npm run check:assets
npm run build
```

Comprobaciones complementarias:

```powershell
# Sin sombras, degradados, HTML dinámico, contacto prohibido ni URLs hardcodeadas en componentes
Select-String -Path src/components/*.astro -Pattern 'box-shadow|gradient|innerHTML|tel:|mailto:|whatsapp|href="https?://'

# El build contiene los anclajes, ganchos de idioma/menú, imágenes optimizadas y enlaces oficiales
Select-String -Path dist/index.html -Pattern 'id="inicio"|id="identidad"|id="ministerios"|id="obra-social"|id="contacto"|id="mobile-drawer"'
Select-String -Path dist/index.html -Pattern 'data-lang="es"|data-lang="en"|aria-controls="mobile-drawer"|aria-expanded="false"'
Select-String -Path dist/index.html -Pattern 'nosotros_20-1280w\.webp|nosotros_13-1280w\.webp|pastos_danilo_wife-1280w\.webp|nosotros_16-1280w\.webp|/logos/IBCE-COLOR\.svg|/logos/IBCE-WHITE\.svg'
Select-String -Path dist/index.html -Pattern 'docs\.google\.com/forms|facebook\.com/IglesiaBiblicaCaminodeEsperanza|google\.com/maps'

# Sin referencias a context/ ni galería original en el código fuente
Select-String -Path src/components/*.astro, src/pages/*.astro -Pattern 'context/|images/gallery'

# context/ intacto y archivos base sin cambios
git status --short context
git diff --name-only -- src/landing/src/data/content.ts src/landing/src/data/site.ts src/landing/src/data/assets.ts src/landing/src/layouts/BaseLayout.astro src/landing/src/styles/global.css
```

Resultado esperado: los tres comandos npm sin errores; los `Select-String` de componentes sin coincidencias; `dist/index.html` con todos los anclajes, ganchos, imágenes y enlaces; `git status --short context` vacío; `git diff --name-only` sin salida para los archivos base.

---

## 7. Riesgos y decisiones

- **Interactividad diferida a Fase 5:** `steps.md` (fase 4) menciona persistencia en `localStorage` y cierre del drawer, pero la fase 5 es la que implementa la lógica. En esta fase se entrega solo el marcado y los ganchos estáticos; sin JavaScript la página es completamente funcional en español y el drawer permanece cerrado.
- **Ubicación de `nosotros_16` y fotos de obra social:** la maqueta usa `nosotros_16` como full-bleed al final de Ministerios y Obra social no tiene fotos; además no hay originales aprobados de entrega de alimentos/sillas. Se mantiene `IMAGES.entrance` en Ministerios y Obra social queda sin imágenes, con comentario de inserción para cuando existan originales (sin inventar assets ni `alt`).
- **Logotipos SVG con margen interno:** los archivos oficiales tienen `viewBox="0 0 1024 1024"` con el símbolo centrado (~48 % del lienzo). Para igualar el tamaño visual de 28 px de la maqueta se renderiza un `<img>` de 56 px con margen negativo de 14 px (`3.5rem` / `-0.875rem`), de modo que ocupa ~28 px en el flujo sin recortar ni editar el SVG.
- **CSS acotado y reglas compartidas:** `.section-header`, `.section-title`, `.section-kicker` y `.index-*` se repiten en los componentes que las usan en lugar de moverlas a `global.css`; así se respeta la Fase 1 (estilos de sección junto a su componente) y no se altera el archivo global.
- **Skip link y `main`:** se cambia `#contenido` por `#inicio` para coincidir con la maqueta y con el enlace de marca; es el único cambio de anclaje respecto de la Fase 2.
- **Etiquetas `aria-label` de idioma:** los botones ES/EN conservan etiquetas fijas orientadas al idioma destino (`Cambiar a español` / `Switch to English`), como la maqueta, y no llevan `data-aria-*`; el grupo `.lang-toggle` sí lleva `data-aria-*` para actualizar su nombre accesible en Fase 5.
- **Marca del footer sin `aria-label`:** el enlace visible «Camino de Esperanza» ya proporciona nombre accesible; añadir un `aria-label` distinto en inglés en un texto visible podría incumplir la regla de etiqueta-en-el-nombre. Se mantiene como la maqueta.
- **Horarios en footer sin claves nuevas:** en lugar de duplicar «Domingos, 9:00 a.m.» en el diccionario, se compone con el día traducible de `schedule` y el tiempo de `MEETING_SCHEDULE`; evita cadenas redundantes y mantiene una única fuente.
- **Espacios en textos compuestos:** en el lead de obra social, la nota del pastor y los horarios del footer se usan `{" "}` y `{`, ${slot.time}`}` explícitos para que el cambio de idioma (que reemplaza `textContent` nodo a nodo) no pierda espacios.
