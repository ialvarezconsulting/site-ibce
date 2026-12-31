# Alta del sitio IBCE en Google Search Console

Guía paso a paso para registrar y monitorizar `https://ialvarezconsulting.github.io/site-ibce/` en Google Search Console (GSC).

> **Resumen rápido:** propiedad de tipo *Prefijo de URL* → verificar con archivo HTML en `src/landing/public/` → enviar `sitemap-index.xml` → solicitar indexación de la home → revisar «Páginas» y «Experiencia» a los pocos días.

---

## 0. Antes de empezar

1. **Cuenta de Google:** usa una cuenta institucional o compartida de la iglesia (no una personal de un voluntario) o, si usas una personal, añade después otro propietario como respaldo (paso 6). El acceso a GSC queda ligado a esa cuenta.
2. **Elige el tipo de propiedad:**
   - **Ahora (sin dominio):** *Prefijo de la URL* con `https://ialvarezconsulting.github.io/site-ibce/` (con barra final). Solo cubre esa ruta.
   - **Dominio ya configurado (recomendado):** propiedad de tipo *Dominio* con `caminodeesperanzaguayabo.org` (cubre `http`, `https`, apex y `www`). Ver sección 7.

---

## 1. Añadir la propiedad

1. Entra en <https://search.google.com/search-console> con la cuenta elegida.
2. Pulsa **Añadir propiedad**.
3. En el cuadro **Prefijo de la URL**, escribe exactamente:

   ```text
   https://ialvarezconsulting.github.io/site-ibce/
   ```

   (con `https://` y barra final; sin espacios).
4. Pulsa **Continuar**. GSC pedirá verificar la propiedad.

---

## 2. Verificar la propiedad

En GitHub Pages no hay acceso a DNS del subdominio `github.io`, así que se usa el archivo HTML o la etiqueta HTML. **Recomendado: archivo HTML** (no requiere tocar código ni rebuild local).

### Opción A — Archivo HTML (recomendada)

1. En la pantalla de verificación despliega **Archivo HTML** y descarga el archivo `google<token>.html` (el nombre lo genera GSC).
2. Cópialo a `src/landing/public/` (Astro copia todo `public/` a `dist/` en cada build):

   ```powershell
   Copy-Item "$env:USERPROFILE\Downloads\google<token>.html" "src/landing/public/"
   ```

3. Comprueba que el archivo llega al build y haz commit/push:

   ```powershell
   cd src\landing
   npm run build
   Test-Path "dist\google<token>.html"   # debe ser True
   cd ..\..
   git add src/landing/public/google<token>.html
   git commit -m "chore: add Google Search Console verification file"
   git push origin master
   ```

4. Espera a que el workflow **Deploy to GitHub Pages** termine en verde y abre en el navegador:

   ```text
   https://ialvarezconsulting.github.io/site-ibce/google<token>.html
   ```

   Debe devolver 200 y mostrar el texto `google-site-verification: google<token>.html`.
5. Vuelve a GSC y pulsa **Verificar**. Si falla, espera 1–2 minutos (caché de GitHub Pages) y reintenta.

> No borres ese archivo después: GSC vuelve a comprobar la propiedad periódicamente.

### Opción B — Etiqueta HTML

1. En GSC despliega **Etiqueta HTML** y copia la meta:

   ```html
   <meta name="google-site-verification" content="TOKEN" />
   ```

2. Pégala dentro de `<head>` en `src/landing/src/layouts/BaseLayout.astro`.
3. `npm run build`, commit/push, espera el despliegue y pulsa **Verificar** en GSC.
4. No elimines la etiqueta después.

---

## 3. Enviar el sitemap

1. En el menú lateral, entra en **Sitemaps**.
2. En **Añadir un sitemap**, el campo ya muestra el prefijo `https://ialvarezconsulting.github.io/site-ibce/`; escribe solo:

   ```text
   sitemap-index.xml
   ```

   La URL completa a enviar es `https://ialvarezconsulting.github.io/site-ibce/sitemap-index.xml` (GSC sigue el índice hasta `sitemap-0.xml`).
3. Pulsa **Enviar**.
4. En unos segundos/minutos el estado debe pasar a **Correcto** con **1 URL detectada** (`https://ialvarezconsulting.github.io/site-ibce/`).

> `robots.txt` ya declara `Sitemap: https://ialvarezconsulting.github.io/site-ibce/sitemap-index.xml`, así que Google también lo descubre por esa vía; enviarlo en GSC acelera el proceso y da informe de estado.

---

## 4. Solicitar la indexación de la página

1. Arriba, en la barra **Inspeccionar cualquier URL del sitio**, pega:

   ```text
   https://ialvarezconsulting.github.io/site-ibce/
   ```

   y pulsa Enter.
2. GSC muestra si la URL está indexada. Pulsa **Probar URL en vivo** para ver la versión actual (HTML renderizado, captura, recursos).
3. Pulsa **Solicitar indexación**. Es una cola prioritaria, no instantánea (normalmente días, a veces horas; el límite ronda 10 solicitudes al día).
4. En **Ver HTML rastreado** puedes confirmar que Google ve el `<title>`, canonical, JSON-LD, etc.

---

## 5. Qué revisar durante las primeras semanas

| Informe | Qué mirar |
|---|---|
| **Páginas** (Indexación) | Debe aparecer 1 URL indexada. Estados iniciales como «URL desconocida para Google» o «Rastreada, actualmente no indexada» son normales los primeros días; si sigue así tras 1–2 semanas, revisa calidad/contenido y vuelve a solicitar indexación. |
| **Sitemaps** | Estado «Correcto», 1 URL detectada. |
| **Experiencia** → Core Web Vitals | Al principio «No hay datos»: los datos de campo (CrUX) requieren tráfico real. PSI en laboratorio puede dar 100 y aquí seguir sin datos; es normal en un sitio nuevo. |
| **Mejoras** / datos estructurados | Puede tardar en aparecer. El JSON-LD (`Church` + `LocalBusiness`) ya está validado con Rich Results Test; no es obligatorio que GSC muestre un informe de mejora para este tipo. |
| **Seguridad y cumplimiento** → Acciones manuales | Debe estar limpio. |
| **Estadísticas de rastreo** | Opcional; confirma que Googlebot descarga `robots.txt` y la página con 200. |

No configures segmentación internacional ni parámetros de URL: el sitio es una sola página y el idioma se alterna en cliente.

---

## 6. Usuarios y permisos

1. **Configuración → Usuarios y permisos → Añadir usuario**.
2. Añade al menos otro propietario de confianza (idealmente una cuenta institucional) con permiso **Propietario** o **Completo**, para no perder el acceso si la cuenta principal falla.
3. El permiso **Completo** permite editar sitemaps y solicitar indexación; **Restringido** solo lectura.

---

## 7. Cuando agregues el dominio propio

1. En GSC: **Añadir propiedad → Dominio** → escribe `caminodeesperanzaguayabo.org` (sin `https://` ni `www`).
2. GSC te dará un registro **TXT** (`google-site-verification=...`). Créalo en el DNS del registrador en el nombre `@`:
   - Espera la propagación y pulsa **Verificar**. Esta verificación cubre todo el dominio y subdominios, y no se pierde si cambias de hosting.
3. Comprueba en **Ajustes de rastreo → Dirección preferente** que lo que corresponde (normalmente el dominio ya queda como canónico por el `canonical` y la redirección de GitHub Pages).
4. Envía el sitemap del dominio: `https://caminodeesperanzaguayabo.org/sitemap-index.xml` (en la propiedad de dominio, el campo ya lleva `https://caminodeesperanzaguayabo.org/`).
5. Solicita indexación de la URL nueva.
6. Opcional: en la propiedad antigua de `github.io`, usa **Configuración → Cambio de dirección** hacia la propiedad del dominio solo cuando el dominio nuevo esté verificado e indexado y haya redirección 301 activa. Mantén la propiedad antigua unos meses para comprobar que las redirecciones funcionan.
7. En `astro.config.mjs`, `site` ya es `https://caminodeesperanzaguayabo.org` y `base` está eliminado, por lo que canonical, OG, JSON-LD, sitemap y `robots.txt` apuntan al dominio nuevo.

---

## 8. Problemas comunes

| Síntoma | Causa probable | Solución |
|---|---|---|
| «No se ha podido verificar la propiedad» con archivo HTML | Aún no se ha desplegado, falta `/site-ibce/` en la URL o el archivo no está en `public/` | Revisa el run de Actions, prueba la URL del archivo en el navegador y reintenta |
| Sitemap «No se pudo obtener» | URL incorrecta o propiedad con prefijo distinto | Escribe solo `sitemap-index.xml`; comprueba que `https://ialvarezconsulting.github.io/site-ibce/sitemap-index.xml` abre en el navegador |
| «Rastreada, actualmente no indexada» durante días | Sitio nuevo con poco contenido/enlaces | Normal al inicio; solicita indexación, comparte el enlace en Facebook y espera 1–2 semanas |
| Core Web Vitals «No hay datos» | Muestra insuficiente de usuarios reales | Esperar; mientras tanto usar PageSpeed Insights (laboratorio) |
| Rich Results no muestra informe | `Church`/`LocalBusiness` no siempre genera informe de mejora | Es opcional; la validez ya se comprobó en Rich Results Test |
| Perdiste acceso a la cuenta | La cuenta propietaria ya no está disponible | Por eso conviene añadir un segundo propietario en el paso 6 |
