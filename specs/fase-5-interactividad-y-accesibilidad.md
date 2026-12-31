# Spec — Fase 5: Interactividad y accesibilidad

**Proyecto:** Sitio web IBCE (Astro) — `src/landing/`
**Fase:** 5 de 7 (`steps.md`)
**Depende de:** Fase 2 (`specs/fase-2-diccionarios-y-datos.md`) — `content.ts`, `LANG_STORAGE_KEY`, `isLang`, `DEFAULT_LANG` y contrato `data-es`/`data-en`, `data-alt-*`, `data-aria-*`; Fase 4 (`specs/fase-4-componentes-por-seccion.md`) — componentes con ganchos estáticos de idioma y menú móvil, skip link, imágenes y enlaces
**Habilita:** Fases 6–7 (SEO y metadatos, verificación final)

---

## 1. Objetivo

Implementar la capa cliente mínima del sitio y cerrar las brechas de accesibilidad, sin añadir dependencias ni marcado dinámico:

1. Crear `src/landing/src/scripts/main.ts` con la lógica de idioma (`localStorage` → `ibce-lang`) y el menú móvil accesible.
2. Conectar el script desde `BaseLayout.astro` y completar el contrato de `<title>` y `<meta name="description">` con `data-es`/`data-en` para que el cambio de idioma actualice también los metadatos.
3. Hacer operativo el enlace «Saltar al contenido» con `tabindex="-1"` en `<main id="inicio">` y asegurar foco visible en todas las superficies, incluido el footer oscuro.
4. Verificar contraste WCAG, jerarquía de encabezados, `alt`, navegación por teclado, cierre del menú con `Escape` y respeto a `prefers-reduced-motion`.

**Fuentes de verdad:** `steps.md` (fases 5 y 7), `context/mock-up/landing/index.html` (script de referencia, líneas 1417–1497), `context/mock-up/landing/paleta.md`, `AGENTS.md`, `specs/fase-2-diccionarios-y-datos.md`, `specs/fase-4-componentes-por-seccion.md`.
**Restricción:** no modificar ni borrar nada dentro de `context/`.

---

## 2. Alcance

### Dentro de alcance

- Crear `src/landing/src/scripts/main.ts`.
- Modificar `src/landing/src/layouts/BaseLayout.astro`:
  - props bilingües para título y descripción;
  - `<title>` y `<meta name="description">` con `data-es`/`data-en`;
  - carga del script cliente.
- Modificar `src/landing/src/pages/index.astro`:
  - pasar los cuatro valores de metadatos a `BaseLayout`;
  - añadir `tabindex="-1"` a `<main id="inicio">`.
- Modificar `src/landing/src/styles/global.css`: suprimir el outline del foco programático sobre `main` (no interactivo) y conservar el foco visible en `a` y `button`.
- Modificar `src/landing/src/components/Footer.astro`: usar outline claro (`--bg`) para `:focus-visible` de sus enlaces sobre fondo oscuro.
- Verificar (y corregir solo si falla) contraste, foco, encabezados, `alt`, enlaces externos y `prefers-reduced-motion` en los componentes existentes.

### Fuera de alcance (fases posteriores)

- Open Graph, favicon, JSON-LD, `hreflang` y verificación de URLs en producción (Fase 6).
- Documentación final de comandos y tareas pendientes en `steps.md`/README (Fase 7).
- Fotos reales de obra social, nuevos assets o cambios de copy/diccionarios (`content.ts`, `site.ts`, `assets.ts` permanecen sin cambios).
- Rediseño visual, nuevos estilos de sección, animaciones, dependencias npm o nuevos validadores.
- Tema oscuro, sincronización entre pestañas (`storage` event), focus trap o cierre del drawer por clic fuera: no forman parte de esta fase.

---

## 3. Arquitectura e implementación

### 3.1 Árbol de archivos resultante

```
src/landing/src/
├── components/
│   └── Footer.astro        # modifica: focus-visible claro en enlaces del footer
├── layouts/
│   └── BaseLayout.astro    # modifica: props bilingües, data-* en title/meta, script
├── pages/
│   └── index.astro         # modifica: props de metadatos y main[tabindex="-1"]
├── scripts/
│   └── main.ts             # nuevo: idioma + menú móvil
└── styles/
    └── global.css          # modifica: main:focus { outline: none; }
```

Sin cambios: `src/data/*.ts`, `src/components/{Header,Hero,Identidad,Ministerios,ObraSocial}.astro`, `public/`, `package.json`.

### 3.2 `BaseLayout.astro` — metadatos bilingües y carga del script

Imports: `../styles/global.css` y `{ es, en }` desde `../data/content` (solo para valores por defecto; no se duplican textos).

```ts
interface Props {
  title?: string;
  titleEn?: string;
  description?: string;
  descriptionEn?: string;
}
```

| Prop | Tipo | Valor por defecto |
|---|---|---|
| `title` | `string` | `es.meta.title` |
| `titleEn` | `string` | `en.meta.title` |
| `description` | `string` | `es.meta.description` |
| `descriptionEn` | `string` | `en.meta.description` |

Marcado obligatorio en `<head>`:

```astro
<title data-es={title} data-en={titleEn}>{title}</title>
<meta
  name="description"
  content={description}
  data-es={description}
  data-en={descriptionEn}
/>
```

- `<html lang="es">` se mantiene en el render inicial (español); el script lo actualiza en cliente.
- Al final de `<body>`, después de `<slot />`, incluir:

```astro
<script>
  import "../scripts/main";
</script>
```

Astro lo empaqueta como módulo diferido; el script incluye igualmente una guarda de `readyState`/`DOMContentLoaded` para ejecutarse solo con el DOM listo.

### 3.3 `index.astro` — metadatos y skip link

```astro
<BaseLayout
  title={es.meta.title}
  titleEn={en.meta.title}
  description={es.meta.description}
  descriptionEn={en.meta.description}
>
  <a class="skip-link" href="#inicio" ...>{es.a11y.skipToContent}</a>
  <Header />
  <main id="inicio" tabindex="-1">
    ...
  </main>
  <Footer />
</BaseLayout>
```

- `tabindex="-1"` permite que, al activar el skip link, el foco de teclado se ubique en el contenido principal y el siguiente `Tab` entre en el primer enlace del hero.
- En `global.css` añadir, junto a las reglas base:

```css
main:focus {
  outline: none;
}
```

No se elimina el outline de `a`/`button`; el foco visible de esos elementos sigue siendo `outline: 2px solid var(--ink); outline-offset: 3px;`.

### 3.4 `src/scripts/main.ts` — contrato de comportamiento

El script es un módulo TypeScript sin dependencias externas. Importa únicamente las constantes y el guard de idioma de `content.ts`:

```ts
import {
  DEFAULT_LANG,
  LANG_STORAGE_KEY,
  isLang,
  type Lang,
} from "../data/content";
```

No importa `es`, `en` ni `dictionaries`; no contiene textos de copy ni construye marcado. Prohibido `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write` y `eval`.

#### 3.4.1 Idioma

Selección de elementos (todos opcionales en el DOM; el script no debe fallar si faltan):

| Grupo | Selector | Actualización |
|---|---|---|
| Botones de idioma | `.lang-btn[data-lang]` | `aria-pressed` = `"true"` solo para `data-lang === lang` |
| Textos traducibles | `[data-es][data-en]:not(title):not(meta)` | `el.textContent = lang === "en" ? el.dataset.en : el.dataset.es` |
| Título | `title[data-es][data-en]` | `document.title = ...` usando `dataset.en`/`dataset.es` |
| Meta descripción | `meta[name="description"][data-es][data-en]` | `setAttribute("content", ...)` usando `dataset.en`/`dataset.es` |
| `alt` informativos | `img[data-alt-es][data-alt-en]` | `img.alt = ...` usando `dataset.altEn`/`dataset.altEs` |
| `aria-label` | `[data-aria-es][data-aria-en]` | `setAttribute("aria-label", ...)` usando `dataset.ariaEn`/`dataset.ariaEs` |

Reglas:

1. `document.documentElement.lang = lang` en cada aplicación.
2. El selector de textos excluye `title` y `meta` para no escribir `textContent` en elementos de `<head>` con `data-es`/`data-en`; esos dos se tratan con su propia rama.
3. `data-*` se lee desde `dataset`: `data-es` → `dataset.es`, `data-en` → `dataset.en`, `data-alt-es` → `dataset.altEs`, `data-aria-en` → `dataset.ariaEn`.
4. Solo se asigna si el valor es `string`; nunca se usa `innerHTML`.
5. Al inicializar:
   - leer `localStorage.getItem(LANG_STORAGE_KEY)` dentro de `try/catch`;
   - validar con `isLang(value)`; si no es válido o falla el almacenamiento, usar `DEFAULT_LANG` (`"es"`);
   - aplicar `setLang(initialLang, false)` (sin reescribir almacenamiento en la carga inicial).
6. Al pulsar un botón `.lang-btn`:
   - validar `button.dataset.lang` con `isLang`;
   - aplicar `setLang(lang, true)`;
   - `setLang(..., true)` guarda `localStorage.setItem(LANG_STORAGE_KEY, lang)` dentro de `try/catch`; si el almacenamiento está bloqueado, el cambio de idioma sigue funcionando en memoria y sin errores de consola.
7. El cambio de idioma debe actualizar también los nodos duplicados de navegación escritorio/drawer y todos los `aria-label` con `data-aria-*` (`brandLabel`, `navLabel`, `languageGroupLabel`, `heroTimesLabel`). Los botones ES/EN conservan sus `aria-label` fijos de la Fase 4.
8. El título del hero son dos `<span>` con `data-es`/`data-en`; el script reemplaza solo su `textContent` y conserva el `<br />` intermedio.
9. No se recompone HTML ni se escapan cadenas manualmente: todos los textos ya existen como atributos `data-*` renderizados por Astro.

Implementación de referencia:

```ts
function getStoredLang(): Lang {
  try {
    const value = window.localStorage.getItem(LANG_STORAGE_KEY);
    return isLang(value) ? value : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
}

function storeLang(lang: Lang): void {
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    /* almacenamiento no disponible o bloqueado */
  }
}

function setLang(lang: Lang, persist: boolean): void {
  document.documentElement.lang = lang;

  langButtons.forEach((button) => {
    button.setAttribute(
      "aria-pressed",
      button.dataset.lang === lang ? "true" : "false",
    );
  });

  translatables.forEach((el) => {
    const value = lang === "en" ? el.dataset.en : el.dataset.es;
    if (typeof value === "string") el.textContent = value;
  });

  if (titleEl) {
    const value = lang === "en" ? titleEl.dataset.en : titleEl.dataset.es;
    if (typeof value === "string") document.title = value;
  }

  if (metaDescription) {
    const value =
      lang === "en" ? metaDescription.dataset.en : metaDescription.dataset.es;
    if (typeof value === "string") {
      metaDescription.setAttribute("content", value);
    }
  }

  altImages.forEach((img) => {
    const value = lang === "en" ? img.dataset.altEn : img.dataset.altEs;
    if (typeof value === "string") img.alt = value;
  });

  ariaLabels.forEach((el) => {
    const value = lang === "en" ? el.dataset.ariaEn : el.dataset.ariaEs;
    if (typeof value === "string") el.setAttribute("aria-label", value);
  });

  if (persist) storeLang(lang);
}
```

#### 3.4.2 Menú móvil

Elementos: botón `.menu-toggle` y contenedor `#mobile-drawer` (clase de apertura `.is-open`, atributo `aria-expanded`).

1. Clic en `.menu-toggle`: alterna `.is-open` en el drawer y sincroniza `aria-expanded` a `"true"`/`"false"`.
2. Clic en cualquier enlace dentro de `#mobile-drawer`: cierra el drawer (`.is-open` fuera, `aria-expanded="false"`).
3. Tecla `Escape` con el drawer abierto (`drawer.classList.contains("is-open")`): cierra el drawer, pone `aria-expanded="false"` y devuelve el foco a `.menu-toggle` con `menuButton.focus()`.
4. Si `.menu-toggle` o `#mobile-drawer` no existen, no lanzar errores; el resto de la lógica (idioma) sigue funcionando.
5. El drawer cerrado permanece oculto por CSS (`display: none`), por lo que sus enlaces no entran en el orden de tabulación.
6. No se usa `preventDefault()` en los enlaces del drawer: la navegación por ancla debe completarse.

Implementación de referencia:

```ts
const menuButton = document.querySelector<HTMLButtonElement>(".menu-toggle");
const drawer = document.getElementById("mobile-drawer");

if (menuButton && drawer) {
  const setMenuOpen = (open: boolean, restoreFocus = false): void => {
    drawer.classList.toggle("is-open", open);
    menuButton.setAttribute("aria-expanded", open ? "true" : "false");
    if (!open && restoreFocus) menuButton.focus();
  };

  menuButton.addEventListener("click", () => {
    setMenuOpen(!drawer.classList.contains("is-open"));
  });

  drawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && drawer.classList.contains("is-open")) {
      setMenuOpen(false, true);
    }
  });
}
```

#### 3.4.3 Arranque

```ts
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initSite, { once: true });
} else {
  initSite();
}
```

`initSite` agrupa las consultas y listeners anteriores. El módulo no debe ejecutar lógica antes de que el DOM esté disponible.

### 3.5 Foco visible y contraste

En `Footer.astro`, dentro de su `<style>` acotado, añadir:

```css
.site-footer a:focus-visible {
  outline-color: var(--bg);
}
```

Motivo: el outline global `var(--ink)` (#06100a) se pierde sobre el fondo del footer (#06100a). Con `--bg` (#f9fcfa), el indicador de foco tiene contraste 18.72:1 sobre el footer. Esta regla cubre el enlace de marca, los enlaces de dirección/contacto y cualquier otro `<a>` del footer.

Auditoría obligatoria de combinaciones (según `paleta.md`; no introducir cambios de color):

| Combinación | Ratio | Uso / regla |
|---|---|---|
| `#06100a` sobre `#f9fcfa` | 18.72:1 | Texto principal |
| `#f9fcfa` sobre `#06100a` | 18.72:1 | Footer oscuro y foco claro en footer |
| `#06100a` sobre `#56bb7c` | 8.10:1 | Único texto permitido sobre verde primario (`.btn-primary`) |
| `#f9fcfa` / blanco sobre `#56bb7c` | 2.31:1 | **Prohibido** |
| `#c69673` sobre `#06100a` | 7.38:1 | Encabezados y acentos del footer |
| `#c69673` sobre `#f9fcfa` | 2.54:1 | Solo líneas `1px`, puntos y subrayados decorativos, nunca texto |
| `#8c6142` sobre `#f9fcfa` | 5.21:1 | Acento en texto sobre fondo claro; en hero `#754e32` |
| `#4a5850` sobre `#f9fcfa` | 7.25:1 | Texto secundario en fondo claro |
| `#a8bbb0` sobre `#06100a` | 9.57:1 | Texto secundario en footer |

Comprobaciones de accesibilidad que deben quedar satisfechas (ya implementadas en Fases 1–4; corregir solo si la verificación detecta una regresión):

- `h1` único en `Hero`; un `h2` en `Identidad`, `Ministerios` y `ObraSocial`; `h3` internos en filas y columnas del footer.
- Skip link es el primer elemento enfocable y apunta a `#inicio`; `<main id="inicio" tabindex="-1">`.
- Imágenes decorativas (fondo hero, logos de cabecera/footer) con `alt=""` y `aria-hidden="true"`; las tres imágenes informativas con `alt` bilingüe (`data-alt-es`/`data-alt-en`).
- Todos los enlaces externos con `target="_blank"` y `rel="noopener noreferrer"`; solo URLs oficiales de `LINKS`.
- Sin `box-shadow` ni degradados; superficies planas.
- Sin animaciones nuevas; `global.css` mantiene `scroll-behavior: smooth` y lo desactiva, junto con transiciones, bajo `prefers-reduced-motion: reduce`.
- Foco visible con `outline` en todos los elementos interactivos: `a`, `button` y enlaces del footer (outline claro).

---

## 4. Contrato con fases anteriores y posteriores

- **Consumo de Fase 4:** el script depende de los ganchos ya renderizados: `.lang-btn[data-lang]` con `aria-pressed`, `.menu-toggle` con `aria-expanded`/`aria-controls`, `#mobile-drawer`, nodos `[data-es][data-en]`, imágenes `[data-alt-es][data-alt-en]` y elementos `[data-aria-es][data-aria-en]`. No se renombran atributos ni clases.
- **Consumo de Fase 2:** `LANG_STORAGE_KEY`, `DEFAULT_LANG` e `isLang` provienen de `content.ts`; la clave persistida es exactamente `ibce-lang`. El script no importa los diccionarios ni contiene copy.
- **`BaseLayout`:** expone props bilingües opcionales con respaldo en `es`/`en`; el render inicial sigue en español. El script actualiza `<html lang>`, `<title>` y `<meta name="description">` en cliente, dejando preparada la Fase 6 para añadir Open Graph/favicon sin rehacer la lógica.
- **Fase 6/7:** no se añaden metadatos SEO nuevos; la verificación final de enlaces, build y documentación corresponde a fases posteriores.

---

## 5. Criterios de aceptación

1. Existe `src/landing/src/scripts/main.ts` con la lógica de idioma y menú móvil descrita, sin dependencias externas y sin `innerHTML`/`outerHTML`/`insertAdjacentHTML`/`document.write`/`eval`.
2. `BaseLayout.astro` acepta `title`, `titleEn`, `description` y `descriptionEn` con valores por defecto desde `es`/`en`; emite `<title data-es data-en>` con texto inicial español, `<meta name="description" content data-es data-en>` y carga el script cliente en `body`.
3. `index.astro` pasa los cuatro valores bilingües a `BaseLayout` y `<main id="inicio">` tiene `tabindex="-1"`.
4. El script lee `localStorage` con `LANG_STORAGE_KEY`, valida con `isLang`, usa `DEFAULT_LANG` como respaldo ante valor inválido o excepción, y actualiza en cada cambio:
   - `document.documentElement.lang`;
   - `aria-pressed` de los dos botones ES/EN;
   - `textContent` de todos los nodos `[data-es][data-en]` traducibles;
   - `document.title` y `content` de la meta description;
   - `alt` de las imágenes con `data-alt-*` y `aria-label` de los nodos con `data-aria-*`.
5. Tras pulsar EN se guarda `ibce-lang=en`; al recargar, la página aplica inglés sin error; al pulsar ES se guarda `ibce-lang=es` y se restaura el español. Un valor inválido en almacenamiento o un `localStorage` bloqueado no produce errores y deja la página en español.
6. El menú móvil: el clic en `.menu-toggle` alterna `.is-open` y actualiza `aria-expanded`; el clic en un enlace del drawer lo cierra; `Escape` con el drawer abierto lo cierra y devuelve el foco a `.menu-toggle`; sin `preventDefault()` en los enlaces.
7. El skip link `.skip-link` es funcional: al enfocarlo con teclado aparece visible y al activarlo lleva el foco a `<main id="inicio">`; `main:focus` no muestra outline y los enlaces/botones conservan `outline` visible.
8. Los enlaces del footer muestran outline claro (`--bg`) sobre el fondo `#06100a`; no hay `box-shadow` ni degradados; el texto sobre `#56bb7c` es `#06100a` y no aparece texto claro sobre verde.
9. Se mantienen un único `h1`, los `h2`/`h3` de sección y footer, los `alt` decorativos/informativos y todos los enlaces externos con `target="_blank"` y `rel="noopener noreferrer"`; no se añadieron animaciones y `prefers-reduced-motion` sigue cubierto en `global.css`.
10. `npm run check:content`, `npm run check:assets` y `npm run build` finalizan sin errores dentro de `src/landing/`.
11. `context/` permanece intacto; `content.ts`, `site.ts`, `assets.ts` y los componentes `Header`, `Hero`, `Identidad`, `Ministerios` y `ObraSocial` no se modifican; no se añadieron dependencias npm ni scripts nuevos a `package.json`.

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
# El script no construye HTML ni usa APIs prohibidas
Select-String -Path src/scripts/*.ts -Pattern 'innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(|tel:|mailto:|whatsapp'

# El script contiene los contratos esperados
Select-String -Path src/scripts/*.ts -Pattern 'LANG_STORAGE_KEY|DEFAULT_LANG|isLang|localStorage|textContent|document\.title|Escape|aria-expanded|aria-pressed|mobile-drawer'

# El build conserva los metadatos bilingües y el main enfocable
Select-String -Path dist/index.html -Pattern '<title[^>]*data-es='
Select-String -Path dist/index.html -Pattern 'data-en="Camino de Esperanza Bible Church, Guayabo de Bagaces"'
Select-String -Path dist/index.html -Pattern 'meta name="description"'
Select-String -Path dist/index.html -Pattern '<main id="inicio" tabindex="-1"'

# El bundle cliente contiene la lógica de idioma/menú y no innerHTML
Get-ChildItem dist/_astro/*.js | Select-String -Pattern 'ibce-lang|mobile-drawer|Escape'
Get-ChildItem dist/_astro/*.js | Select-String -Pattern 'innerHTML'

# Estilos: sin sombras/degradados y con foco definido
Select-String -Path src/styles/global.css,src/components/*.astro -Pattern 'box-shadow|linear-gradient|radial-gradient|conic-gradient'
Select-String -Path src/styles/global.css,src/components/Footer.astro -Pattern 'focus-visible|main:focus|outline'

# Jerarquía de encabezados y enlaces externos
Select-String -Path src/components/*.astro,src/pages/index.astro -Pattern '<h1'
Select-String -Path src/components/*.astro -Pattern 'target="_blank"'

# context/ intacto y archivos fuera de alcance sin cambios
git status --short context
git diff --name-only -- src/landing/src/data/content.ts src/landing/src/data/site.ts src/landing/src/data/assets.ts src/landing/src/components/Header.astro src/landing/src/components/Hero.astro src/landing/src/components/Identidad.astro src/landing/src/components/Ministerios.astro src/landing/src/components/ObraSocial.astro src/landing/package.json
```

Resultado esperado: sin coincidencias en el primer `Select-String`; coincidencias en el segundo y en los checks del build/bundle; `dist/index.html` con `data-es`/`data-en` en título y descripción y `main[tabindex="-1"]`; `git status --short context` vacío; `git diff --name-only` sin salida para los archivos fuera de alcance.

### 6.3 Prueba manual en navegador

```powershell
cd src/landing
npm run preview
```

Verificar en la URL local:

1. **Idioma:** clic en EN → todo el contenido visible, `alt`, `aria-label`, `<html lang>`, título de pestaña y meta description cambian; los botones reflejan `aria-pressed` correcto. Recargar → persiste EN (`localStorage["ibce-lang"] === "en"`). Clic en ES → vuelve todo al español y persiste `es`. Sin errores en consola.
2. **Menú móvil** (viewport < 768 px): abrir con el botón → `aria-expanded="true"`, drawer visible; clic en un enlace → se cierra y navega al ancla; abrir y pulsar `Escape` → se cierra, `aria-expanded="false"` y el foco vuelve al botón.
3. **Teclado:** desde la barra de direcciones, primer `Tab` enfoca el skip link visible; `Enter` lleva el foco a `<main>`; el siguiente `Tab` entra en el primer enlace del hero. Recorrer cabecera, hero, secciones y footer comprobando outline visible en todos los enlaces/botones (incluido el footer oscuro).
4. **Contraste y estilo:** sin `box-shadow` ni degradados; botón primario con texto oscuro sobre verde; acentos y textos del footer legibles; no hay texto claro sobre `#56bb7c`.
5. **Movimiento reducido:** con `prefers-reduced-motion: reduce` emulado, el scroll y las transiciones no se animan.
6. **Encabezados y `alt`:** un solo `h1`; imágenes decorativas ocultas a lector de pantalla; imágenes informativas con `alt` correcto en el idioma activo.

---

## 7. Riesgos y decisiones

- **Sin `innerHTML`:** la maqueta usaba `innerHTML` para cambiar textos; se sustituye por `textContent` nodo a nodo, apoyándose en los atributos `data-es`/`data-en` ya renderizados. Los nodos compuestos (título del hero y lead de obra social) conservan su estructura porque cada hoja traducible tiene sus propios atributos.
- **`title` y `meta` fuera del selector general:** ambos llevan `data-es`/`data-en` para el contrato de metadatos, pero no son nodos de texto visibles; se excluyen con `:not(title):not(meta)` y se actualizan con `document.title`/`setAttribute("content", ...)`.
- **Escritura de idioma:** solo se persiste al pulsar un botón; la carga inicial lee el valor guardado sin reescribirlo. Así se evita crear `ibce-lang` en visitas que nunca cambian de idioma. Un valor inválido o almacenamiento bloqueado cae a `es` sin romper la página.
- **Sin sincronización entre pestañas:** no se escucha el evento `storage` ni se añade focus trap al drawer; el drawer es un bloque desplegable, no un modal, y sus enlaces cerrados quedan fuera del tab order por `display: none`.
- **Foco en footer oscuro:** el outline global `var(--ink)` sería invisible sobre `#06100a`; se sobrescribe solo en `.site-footer a:focus-visible` con `var(--bg)`. El foco programático de `<main>` no muestra outline para no rodear toda la página; los elementos interactivos mantienen el indicador.
- **Foco en `main`:** `tabindex="-1"` no añade `<main>` al orden de tabulación; solo permite recibir foco al activar el skip link. Es la forma estándar de hacer funcional «Saltar al contenido» sin convertir el contenedor en un control.
- **Posible inclusión de diccionarios en el bundle:** el script importa solo `DEFAULT_LANG`, `LANG_STORAGE_KEY`, `isLang` y el tipo `Lang`; el build de Vite elimina `es`/`en` no usados. La verificación del bundle debe confirmar que no aparecen textos largos del diccionario; si el empaquetador los conservara, extraer las constantes de idioma a un módulo pequeño reexportado por `content.ts` sin cambiar su API pública.
- **Render inicial en español:** el HTML servido sigue en español y el script aplica el idioma guardado al cargar el módulo diferido; puede haber un parpadeo mínimo antes de aplicar EN. No se añade un script inline bloqueante para mantener el CSP/arquitectura simple y el contenido funciona sin JS en español.
- **`prefers-reduced-motion`:** no se añaden animaciones; se mantienen las reglas existentes de `global.css` que desactivan `scroll-behavior: smooth` y transiciones.
