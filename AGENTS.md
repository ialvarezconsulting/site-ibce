# AGENTS.md — Sitio web IBCE

## Idioma y rol

- Responder al usuario en **español**.
- El sitio es **100 % bilingüe (ES / EN)**; no dejar textos sin traducir ni `alt` en un solo idioma.
- Entorno: Windows PowerShell 5.1, Node.js instalado (`node`).

## Fuente de verdad y alcance

- **Maqueta aprobada:** `context/mock-up/landing/` (`index.html` + `paleta.md`).
- **Contenido institucional:** `context/iglesia-ibce.md` (no inventar datos).
- **App Astro:** `src/landing/` (todo el código del sitio web vive aquí).
- **No modificar ni borrar** archivos dentro de `context/` al construir la app (salvo cambios explícitos pedidos por el usuario).

## Diseño (`landing` — Editorial Minimalista)

- **Paleta y contraste WCAG (obligatorio):**
  - Fondo `#f9fcfa` (85–90 %), tinta/footer `#06100a`.
  - Primario `#56bb7c` → **siempre** texto `#06100a` (8.10:1). **Prohibido** texto `#f9fcfa`/blanco sobre `#56bb7c` (2.31:1).
  - Acento `#c69673` → solo líneas `1px`, puntos y encabezados en footer oscuro (en texto sobre fondo claro usar `#8c6142`).
  - Secundarios: `#4a5850` (fondo claro), `#a8bbb0` (footer oscuro).
- **Tipografía:** `Newsreader` (títulos) y `DM Sans` (cuerpo/UI, `tabular-nums` en horarios).
- **Estilo:** superficies planas (sin `box-shadow`, sin degradados), sin clichés religiosos.

## Datos y enlaces oficiales

- **Horarios:** domingos 9:00 a.m. (culto principal + niños y adolescentes); miércoles 7:00 p.m. (oración, sin servicio infantil).
- **Ubicación:** Guayabo de Bagaces, Guanacaste — 500 sur y 50 este del Ebais (`10.7021264, -85.2238343`).
- **Google Maps:**
  - Lugar: `https://www.google.com/maps/place/Iglesia+B%C3%ADblica+Camino+de+Esperanza/@10.7016837,-85.2250672,17z/data=!4m6!3m5!1s0x8f755c4ecfbd6e27:0x1124288e4fe24a47!8m2!3d10.7021264!4d-85.2238343!16s%2Fg%2F11c1pdxk9j?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D`
  - Embed: `https://www.google.com/maps?q=10.7021264,-85.2238343&z=16&output=embed`
  - Ruta: `https://www.google.com/maps/dir/?api=1&destination=10.7021264,-85.2238343`
- **Facebook:** `https://www.facebook.com/IglesiaBiblicaCaminodeEsperanza` (única red social oficial).
- **Registro de visitas (Google Forms):** `https://docs.google.com/forms/d/e/1FAIpQLScOfvXhiLUKsv11nsDPHeYaNmFvrRtczR_CFmcIkvU9SclyNw/viewform`
- **Seguridad y contacto:** NO publicar teléfono, WhatsApp ni correo electrónico (solo Google Forms, Facebook y Google Maps).
- **Pendiente visual:** fotos reales de obra social (entrega de alimentos/sillas).

## Assets e imágenes

- **Logos:** `context/images/logos/svg/IBCE-COLOR.svg`, `variantes/IBCE-BLACK.svg`, `variantes/IBCE-WHITE.svg` (PNG en `png/`). `viewBox="262 258 500 508"`.
- **Fotos clave en `context/images/gallery/`:** `nosotros_20.png` (hero), `nosotros_13.jpg`, `nosotros_16.jpg`, `pastos_danilo_wife.jpg` (pastor y esposa).
- **Optimización (usar script, NO leer binarios pesados):**
  ```powershell
  powershell -NoProfile -ExecutionPolicy Bypass -File scripts/optimize-images.ps1 -Files "nosotros_20.png,nosotros_13.jpg,nosotros_16.jpg,pastos_danilo_wife.jpg" -Widths "640,1280,1600" -OutDir "context/images/optimized"
  ```
  Usa `ffmpeg` (`libwebp`) y preserva originales.

## Reglas de eficiencia (tokens)

- Leer `context/mock-up/landing/index.html` por rangos de líneas cuando sea necesario, no completo en cada tarea.
- Mantener el código modular por secciones (`Header`, `Hero`, `Identidad`, `Ministerios`, `ObraSocial`, `Footer`) y textos en diccionarios `es`/`en`.
