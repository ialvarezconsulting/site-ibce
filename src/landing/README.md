# Sitio web IBCE — App Astro

Sitio bilingüe (ES / EN) de la Iglesia Bíblica Camino de Esperanza, ubicado en `src/landing/`.

## Requisitos

- Node.js (v24 recomendado; el proyecto usa Astro 7).
- npm.
- Windows PowerShell 5.1 o superior.

## Comandos

Ejecutar desde `src/landing/`:

```powershell
cd src/landing

# Instalar dependencias (solo la primera vez o tras cambiar package.json)
npm install

# Servidor de desarrollo con recarga en caliente
npm run dev

# Validar diccionarios ES/EN, URLs oficiales, horarios y ausencia de contacto no autorizado
npm run check:content

# Validar imágenes optimizadas, logos, rutas, srcset, dimensiones y alt
npm run check:assets

# Compilar el sitio estático en dist/
npm run build

# Servir la compilación de producción (por defecto en http://localhost:4321/)
npm run preview
```

## Estructura principal

- `src/data/content.ts`: diccionarios completos `es` / `en` y helpers de idioma.
- `src/data/site.ts`: datos institucionales, horarios y enlaces oficiales (Google Maps lugar/embed/ruta, Facebook y Google Forms).
- `src/data/assets.ts`: contrato de imágenes responsivas y logos.
- `src/components/`: secciones `Header`, `Hero`, `Identidad`, `Ministerios`, `ObraSocial` y `Footer`.
- `src/layouts/BaseLayout.astro`: metadatos bilingües, Open Graph, favicon y carga de estilos/scripts.
- `src/scripts/main.ts`: cambio de idioma con persistencia en `localStorage` (`ibce-lang`), apertura/cierre del menú móvil y cierre con `Escape`.
- `public/images/`: fotos optimizadas en WebP (`640w`, `1280w`, `1600w`).
- `public/logos/`: logos oficiales SVG.

## Publicación

- Guía de despliegue en GitHub Pages y configuración de dominio propio: [`docs/publicar-github-pages.md`](../../docs/publicar-github-pages.md).

## Tareas pendientes conocidas

- **Fotos reales de obra social:** falta incorporar las fotografías aprobadas de entrega de alimentos y sillas de ruedas. El espacio está reservado en `src/components/ObraSocial.astro`. Para integrarlas:
  1. Optimizar los originales con `scripts/optimize-images.ps1` (sin modificar `context/`).
  2. Copiar las variantes WebP a `public/images/`.
  3. Añadir las claves de `alt` en `es` y `en` dentro de `src/data/content.ts`.
  4. Registrar las imágenes en `src/data/assets.ts` e insertar el par asimétrico en `ObraSocial.astro` (proporciones `4/5` y `16/10`).
- **Dominio de producción:** cuando se defina, añadir `canonical`, `hreflang`, `og:url` y `og:image`. No se inventan URLs absolutas por ahora.
- **Mapa embebido:** la URL oficial de embed está centralizada en `LINKS.mapsEmbed` y validada por `check:content`, pero la maqueta actual no muestra un iframe; se puede agregar en una fase futura si se desea.

## Canales oficiales

Solo Google Forms (tarjeta de bienvenida), Facebook y Google Maps. No publicar teléfono, WhatsApp ni correo electrónico.
