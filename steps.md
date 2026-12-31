# Pasos sugeridos para implementar el sitio web IBCE (Astro)

Este documento propone el orden de trabajo para construir la app Astro en `src/landing/` a partir de la maqueta aprobada. Toda la implementación debe respetar `AGENTS.md` y no modificar ni borrar archivos de `context/`.

## Fuentes de verdad

- **Diseño y estructura:** `context/mock-up/landing/index.html` (leer por rangos de líneas, no completo).
- **Paleta, tipografía y contraste:** `context/mock-up/landing/paleta.md`.
- **Contenido institucional:** `context/iglesia-ibce.md` (no inventar datos).
- **Logos:** `context/images/logos/svg/IBCE-COLOR.svg`, `variantes/IBCE-BLACK.svg`, `variantes/IBCE-WHITE.svg`.
- **Fotos:** `context/images/gallery/` y versiones optimizadas en `context/images/optimized/`.
- **Restricciones clave:** bilingüe ES/EN en todo el sitio; sin teléfono, WhatsApp ni correo público; superficies planas (sin `box-shadow` ni degradados); primario `#56bb7c` siempre con texto `#06100a`.

---

## Fase 0 — Preparación del entorno

1. Verificar versiones de Node.js y npm (`node -v`, `npm -v`).
2. Confirmar que `src/landing/` es la raíz de la app Astro (todo el código del sitio vive ahí).
3. Inicializar el proyecto Astro dentro de `src/landing/` (por ejemplo con `npm create astro@latest . -- --template minimal --no-install --no-git` o creando manualmente `package.json`, `astro.config.mjs` y `tsconfig.json`).
4. Instalar dependencias: `npm install` dentro de `src/landing/`.
5. Configurar scripts en `package.json`: `dev`, `build`, `preview`.
6. Añadir `src/landing/node_modules/` y `src/landing/dist/` al `.gitignore` si se crea uno en la raíz.

**Criterio de salida:** `npm run dev` levanta el proyecto vacío sin errores.

---

## Fase 1 — Estructura base y estilos globales

1. Crear la estructura de carpetas:
   ```
   src/landing/
   ├── public/
   │   ├── images/          # fotos optimizadas (.webp) y variantes responsive
   │   └── logos/           # SVG del logo IBCE
   ├── src/
   │   ├── components/      # Header, Hero, Identidad, Ministerios, ObraSocial, Footer
   │   ├── layouts/         # BaseLayout.astro
   │   ├── data/            # diccionarios es/en y datos constantes (horarios, enlaces)
   │   ├── scripts/         # lógica cliente (idioma, menú móvil)
   │   ├── styles/          # global.css y tokens
   │   └── pages/
   │       └── index.astro
   └── astro.config.mjs
   ```
2. Extraer de la maqueta los tokens CSS (`:root`) a `src/styles/global.css`: colores, fuentes, contenedor, gutter y reglas base (`box-sizing`, `img`, foco visible, `scroll-behavior`, etc.).
3. Cargar `Newsreader` y `DM Sans` desde Google Fonts en el layout (mismos pesos que la maqueta) y definir respaldos `Georgia` / `system-ui`.
4. Revisar que se conserve la regla WCAG: texto `#06100a` sobre `#56bb7c`; usar `#8c6142` para acentos en texto sobre fondo claro y `#c69673` solo en líneas, puntos y footer oscuro.
5. Crear `BaseLayout.astro` con `<html lang="es">`, meta viewport, fuentes, estilos globales y slot para el contenido.

**Criterio de salida:** layout base renderiza con fondo `#f9fcfa`, tipografía correcta y sin sombras ni degradados.

---

## Fase 2 — Diccionarios y datos centralizados

1. Crear `src/data/content.ts` (o `src/data/i18n.ts`) con:
   - Tipos para claves de idioma (`es` | `en`) y estructura de textos.
   - Diccionarios completos `es` y `en` con **todos** los textos de la maqueta: navegación, hero, identidad, historia, pastor, ministerios, obra social, footer, avisos legales, etiquetas `aria-label`, `alt` de imágenes y metadatos (`title`, `description`).
   - Constantes compartidas: horarios (domingos 9:00 a.m. con niños y adolescentes; miércoles 7:00 p.m. oración sin servicio infantil), coordenadas `10.7021264,-85.2238343`, enlaces oficiales (Google Maps lugar/embed/ruta, Facebook, Google Forms).
2. Revisar que no exista ningún texto visible ni `alt`/`aria-label` sin su versión en inglés.
3. Decidir cómo se aplica el idioma en cliente:
   - Recomendado: renderizar el HTML con atributos `data-es` / `data-en` generados desde el diccionario y un script que intercambie textos, `alt`, `aria-label` y `document.title` (igual que la maqueta, pero sin textos duplicados a mano en los componentes).
   - Alternativa: renderizar ambos idiomas en el DOM y alternar con `hidden`; si se usa, cuidar que no queden textos duplicados para lectores de pantalla.
4. Evitar `innerHTML` con contenido no controlado; si se usa para el `<br>` del título del hero, limitarlo a ese caso o renderizar el salto con CSS.

**Criterio de salida:** todos los textos institucionales existen en `es` y `en` y provienen de una única fuente.

---

## Fase 3 — Assets e imágenes optimizadas

1. Ejecutar el script de optimización (si faltan variantes) sin tocar los originales:
   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File scripts/optimize-images.ps1 -Files "nosotros_20.png,nosotros_13.jpg,nosotros_16.jpg,pastos_danilo_wife.jpg" -Widths "640,1280,1600" -OutDir "context/images/optimized"
   ```
2. Copiar a `src/landing/public/images/` las versiones `.webp` necesarias (hero `nosotros_20`, identidad `nosotros_13` y `pastos_danilo_wife`, obra social `nosotros_16`).
3. Copiar los SVG de logo aprobados a `src/landing/public/logos/` (usar el color/negro/blanco según fondo).
4. Definir en cada `<img>`: `width`/`height` o `aspect-ratio` para evitar CLS, `alt` bilingüe, `loading="lazy"` (excepto hero con `fetchpriority="high"`), y `srcset`/`sizes` con las variantes disponibles.

**Criterio de salida:** imágenes se sirven optimizadas, con dimensiones estables y sin rutas hacia `context/` en producción.

---

## Fase 4 — Componentes por sección

Implementar cada componente con el marcado y las clases de la maqueta, consumiendo los diccionarios y datos de la Fase 2:

1. **Header:**
   - Logo + nombre «Camino de Esperanza», navegación a `#identidad`, `#ministerios`, `#obra-social`, `#contacto`.
   - Selector bilingüe ES / EN con `aria-pressed` y persistencia en `localStorage` (clave `ibce-lang`).
   - Botón de menú móvil (`aria-expanded`, `aria-controls="mobile-drawer"`) y drawer con enlaces que se cierran al seleccionar.
2. **Hero (`#inicio`):**
   - Imagen de fondo `nosotros_20` con `fetchpriority="high"`.
   - Ubicación, título bilingüe, frase, botón primario «Llenar tarjeta de bienvenida» (Google Forms) y enlace «Cómo llegar» (Google Maps ruta).
   - Tarjeta de horarios con `tabular-nums`.
3. **Identidad (`#identidad`):**
   - Encabezado de sección.
   - Fila «Qué creemos» con valores y foto `nosotros_13`.
   - Fila invertida «Historia y liderazgo» con reseña histórica, nota del pastor y foto `pastos_danilo_wife`.
4. **Ministerios (`#ministerios`):**
   - Lista editorial en filas con divisores `1px` y datos de impacto integrados en párrafo; contenido tomado de la maqueta/`context/iglesia-ibce.md`.
5. **Obra social (`#obra-social`):**
   - Texto editorial, par fotográfico asimétrico (`nosotros_16` en proporción `4/5` junto a la otra imagen en `16/10` según maqueta).
   - Dejar preparado el espacio para fotos reales pendientes de obra social.
6. **Footer (`#contacto`):**
   - Fondo `#06100a`, texto `#f9fcfa`, acentos `#c69673`.
   - Cita institucional, horarios, dirección con enlace a Google Maps, Facebook y Google Forms.
   - Aviso de canales oficiales y textos legales; **no** incluir teléfono, WhatsApp ni correo.

**Criterio de salida:** la página reproduce la maqueta sección por sección y todos los componentes compilan en Astro.

---

## Fase 5 — Interactividad y accesibilidad

1. Implementar en `src/scripts/` (o `<script>` de Astro) la lógica de idioma:
   - Detectar idioma guardado en `localStorage` (por defecto `es`).
   - Actualizar `document.documentElement.lang`, `document.title`, textos, `alt` y `aria-label`.
   - Mantener `aria-pressed` correcto en los botones ES/EN.
2. Implementar el menú móvil accesible:
   - Abrir/cerrar con el botón, actualizar `aria-expanded`.
   - Cerrar al hacer clic en un enlace y con tecla `Escape` (mejora sobre la maqueta).
3. Verificar accesibilidad:
   - Enlace «Saltar al contenido» funcional.
   - Foco visible con `outline` definido.
   - Contraste WCAG de todas las combinaciones según `paleta.md` (especialmente nunca texto claro sobre `#56bb7c`).
   - `alt` descriptivo en imágenes informativas; decorativas con `alt=""` y `aria-hidden`.
   - Navegación por teclado y jerarquía de encabezados (`h1` único en hero, `h2` por sección, `h3` internos).
4. Respetar `prefers-reduced-motion` si se agregan animaciones (la maqueta es estática; evitar animaciones innecesarias).

**Criterio de salida:** cambio de idioma y menú funcionan sin errores de consola; navegación completa por teclado.

---

## Fase 6 — SEO y metadatos

1. Configurar en el layout:
   - `title` y `description` bilingües (actualizados al cambiar idioma en cliente) y valores iniciales en español.
   - `lang` dinámico en `<html>`.
   - Open Graph básico (`og:title`, `og:description`, `og:type`, `og:locale`) si se desea.
2. Añadir favicon usando el logo IBCE (`public/logos/` o `public/favicon.svg`).
3. Verificar que las URLs externas usen `target="_blank"` y `rel="noopener noreferrer"`, y que coincidan exactamente con las de `AGENTS.md`.

**Criterio de salida:** metadatos correctos en ES/EN y enlaces oficiales verificados.

---

## Fase 7 — Verificación final

1. Ejecutar `npm run build` en `src/landing/` y corregir errores/avisos.
2. Probar `npm run preview` y revisar:
   - Escritorio y móvil (incluido menú hamburguesa y drawer).
   - Cambio ES/EN y persistencia tras recargar.
   - Enlaces a Google Maps (lugar, embed, ruta), Facebook y Google Forms.
   - Ausencia de textos en un solo idioma, `alt` vacíos incorrectos o claves sin traducir.
3. Revisar que no haya `box-shadow`, degradados ni texto claro sobre el verde primario.
4. Confirmar que no se modificó ni eliminó nada dentro de `context/` y que no se publican datos de contacto no autorizados.
5. Documentar en este mismo archivo (o en un README de `src/landing/`) los comandos para correr el proyecto y las tareas pendientes conocidas (fotos reales de obra social).

---

## Orden recomendado resumido

1. Inicializar Astro en `src/landing/`.
2. Tokens y estilos globales + layout.
3. Diccionarios ES/EN y datos centralizados.
4. Optimizar y copiar imágenes/logos.
5. Header + Hero.
6. Identidad + Ministerios + Obra social.
7. Footer.
8. Script de idioma y menú móvil.
9. SEO, accesibilidad y build de verificación.
