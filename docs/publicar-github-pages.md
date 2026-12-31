# Publicar el sitio IBCE en GitHub Pages

Guía para el repositorio `ialvarezconsulting/site-ibce` (rama `master`). La app Astro vive en `src/landing/` y el build estático se genera en `src/landing/dist/`.

> **Importante antes de empezar:** en `src/data/assets.ts` y `BaseLayout.astro` las rutas de imágenes, logos y favicon son absolutas desde la raíz (`/images/...`, `/logos/...`). Eso funciona si el sitio se sirve en la raíz del dominio, pero **no** en la subruta de un sitio de proyecto (`/site-ibce/`). Si vas a usar dominio propio (sección 2) o renombras el repo a `ialvarezconsulting.github.io`, no hay que tocar rutas. Si publicas sin dominio, aplica el ajuste de la sección 1.5.

---

## 1. Publicar en GitHub Pages

### 1.1 Preparar el proyecto

1. Verifica que el build local pasa (desde `src/landing/`):

   ```powershell
   cd src\landing
   npm run check:content
   npm run check:assets
   npm run build
   ```

2. Confirma que `dist/` no se sube al repo (ya está en `.gitignore`): GitHub Actions lo generará en cada despliegue.

### 1.2 Crear el workflow de despliegue

Crea `.github/workflows/deploy.yml` en la raíz del repo:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [master]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: src/landing
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
          cache: npm
          cache-dependency-path: src/landing/package-lock.json
      - run: npm ci
      - run: npm run check:content
      - run: npm run check:assets
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: src/landing/dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

Notas:

- Se usa `npm ci` con el `package-lock.json` de `src/landing/`.
- Se ejecutan los validadores antes del build: si fallan, no se despliega.
- No hace falta `.nojekyll`: al publicar con Actions el artefacto se sirve tal cual (incluida la carpeta `_astro/`).

### 1.3 Activar GitHub Pages

1. En GitHub, abre el repo → **Settings → Pages**.
2. En **Build and deployment → Source**, elige **GitHub Actions** (no "Deploy from a branch"; si queda en rama, `deploy-pages` falla).
3. El repo debe ser público (Pages en repos privados requiere plan de pago).

Alternativa por CLI (si tienes `gh` autenticado):

```powershell
gh api -X POST repos/ialvarezconsulting/site-ibce/pages -f build_type=workflow
```

### 1.4 Hacer push y verificar

```powershell
git add .github/workflows/deploy.yml
git commit -m "ci: add GitHub Pages deploy workflow"
git push origin master
```

1. En GitHub → pestaña **Actions**, comprueba que el run "Deploy to GitHub Pages" termina en verde.
2. Abre la URL que indica el job `deploy` (`https://ialvarezconsulting.github.io/site-ibce/` si es sitio de proyecto).
3. Revisa en la página publicada:
   - Imágenes, logos y favicon cargan (sin 404 en DevTools → Network).
   - El cambio ES/EN funciona y persiste al recargar.
   - Los enlaces de Maps, Facebook y Google Forms abren en pestaña nueva y apuntan a las URLs oficiales.

Cada push a `master` vuelve a desplegar automáticamente. También puedes relanzarlo a mano desde **Actions → Deploy to GitHub Pages → Run workflow** (`workflow_dispatch`).

### 1.5 Si publicas sin dominio (subruta `/site-ibce/`)

El sitio quedará en `https://ialvarezconsulting.github.io/site-ibce/`. Además de lo anterior:

> **Estado actual del repo:** el dominio propio `caminodeesperanzaguayabo.org` ya está configurado (sección 2), por lo que `astro.config.mjs` usa `site: 'https://caminodeesperanzaguayabo.org'` **sin** `base`, `public/CNAME` está versionado y las rutas de imágenes/logos/favicon se sirven desde la raíz. El helper `withBase` de `assets.ts` se mantiene y con base `/` genera las rutas normales. Esta sección queda solo como referencia si algún día se publica sin dominio.

Pasos de referencia:

1. Configura `src/landing/astro.config.mjs`:

   ```js
   export default defineConfig({
     site: "https://ialvarezconsulting.github.io",
     base: "/site-ibce/",
   });
   ```

2. Prefija las rutas públicas con la base en `src/landing/src/data/assets.ts`. La guarda con `?? "/"` evita romper los validadores, que importan ese archivo directamente en Node (donde `import.meta.env` no existe):

   ```ts
   const BASE = (import.meta.env?.BASE_URL ?? "/").replace(/\/$/, "");

   const withBase = (path: string) => `${BASE}${path}`;
   const srcsetWithBase = (value: string) =>
     value
       .split(", ")
       .map((entry) => {
         const [path, descriptor] = entry.split(" ");
         return `${withBase(path)} ${descriptor}`;
       })
       .join(", ");
   ```

   Aplica `withBase(...)` a `IMAGES.*.src` y `LOGOS.*`, y `srcsetWithBase(...)` a `IMAGES.*.srcset`. Las claves deben seguir empezando por `/images/` y `/logos/` en el código para que `npm run check:assets` pase.

3. Actualiza el favicon en `src/landing/src/layouts/BaseLayout.astro`:

   ```astro
   <link rel="icon" href={`${import.meta.env.BASE_URL}logos/IBCE-BLACK.svg`} type="image/svg+xml" />
   ```

4. Vuelve a ejecutar `npm run check:assets`, `npm run build` y revisa `dist/index.html`: todas las rutas de imágenes/logos/favicon deben empezar por `/site-ibce/`. Luego haz commit y push.

> Atajo si aún no hay dominio: renombra el repo a `ialvarezconsulting.github.io` para que sea sitio de usuario y se sirva en la raíz; así no hace falta `base` ni tocar `assets.ts`.

---

## 2. Agregar un dominio personalizado

Dominio real del sitio: `caminodeesperanzaguayabo.org` (apex canónico; `www` redirige a él).

### 2.1 Definir el dominio principal

Elige si la URL canónica será con `www` o sin `www` (apex). GitHub redirige automáticamente la otra variante hacia la que configures como **Custom domain**. La opción más habitual es usar el apex (`caminodeesperanzaguayabo.org`) y que `www` redirija a él.

### 2.2 Configurar DNS en el registrador

En el panel DNS del registrador del dominio:

| Tipo | Nombre | Valor |
|---|---|---|
| `A` | `@` | `185.199.108.153` |
| `A` | `@` | `185.199.109.153` |
| `A` | `@` | `185.199.110.153` |
| `A` | `@` | `185.199.111.153` |
| `AAAA` (opcional) | `@` | `2606:50c0:8000::153` |
| `AAAA` (opcional) | `@` | `2606:50c0:8001::153` |
| `AAAA` (opcional) | `@` | `2606:50c0:8002::153` |
| `AAAA` (opcional) | `@` | `2606:50c0:8003::153` |
| `CNAME` | `www` | `ialvarezconsulting.github.io` |

- Si tu proveedor DNS usa Cloudflare u otro proxy, deja los registros en **DNS only** (nube gris) al menos hasta que el certificado quede emitido.
- No mezcles el `CNAME` de `www` con registros `A` en `www`, ni dejes registros `A` apuntando a un parking del registrador.
- Si el dominio ya tiene otros registros `A`/`AAAA` en `@` (sitio anterior, parking), elimínalos.

### 2.3 Configurar el dominio en GitHub

1. Repo → **Settings → Pages → Custom domain**, escribe `caminodeesperanzaguayabo.org` y pulsa **Save**.
2. Espera a que GitHub verifique el DNS (puede tardar minutos; hasta 24 h en propagarse).
3. Cuando aparezca la verificación correcta, marca **Enforce HTTPS** (el certificado lo emite GitHub tras validar el DNS; puede tardar unos minutos u horas).

Para que el dominio sobreviva a cada build con Actions, crea además el archivo `src/landing/public/CNAME` con una sola línea (sin `https://`, sin barra final):

```text
caminodeesperanzaguayabo.org
```

Astro copia todo `public/` a `dist/`, así que el `CNAME` viaja en el artefacto. Si únicamente lo configuras en Settings, también funciona, pero tener el archivo versionado evita perderlo.

### 2.4 Ajustar Astro al dominio

En `src/landing/astro.config.mjs`:

```js
export default defineConfig({
  site: "https://caminodeesperanzaguayabo.org",
});
```

- **No** definas `base` (o elimínalo si lo habías puesto en la sección 1.5): con dominio propio el sitio se sirve en `/` y las rutas `/images/...` y `/logos/...` ya funcionan sin cambios.
- Si antes aplicaste el helper de la sección 1.5, puedes dejarlo: con `base` por defecto (`/`) genera las mismas rutas de siempre.
- `canonical`, `og:url`, `og:image`, JSON-LD (`Church`), `sitemap-index.xml` y `robots.txt` ya se generan a partir de `site` + `base`; al cambiar `site` y quitar `base` quedan apuntando al dominio nuevo sin tocar más código. Solo queda pendiente (opcional) una ruta `/en/` con `hreflang` si se quiere indexación bilingüe real.

Haz commit y push (incluyendo `public/CNAME` y `astro.config.mjs`) para que Actions reconstruya y despliegue.

### 2.5 Verificar

```powershell
# DNS: debe resolver a las IP de GitHub Pages
Resolve-DnsName caminodeesperanzaguayabo.org -Type A
Resolve-DnsName www.caminodeesperanzaguayabo.org -Type CNAME

# Respuesta HTTPS y redirección de www al apex
curl.exe -I https://caminodeesperanzaguayabo.org
curl.exe -I https://www.caminodeesperanzaguayabo.org
```

Tras el cambio de dominio, da de alta la propiedad de tipo **Dominio** en Google Search Console y envía el sitemap nuevo (ver [`google-search-console.md`](./google-search-console.md), sección 7).

Comprueba además:

1. `https://caminodeesperanzaguayabo.org` carga con candado (certificado válido) y muestra el sitio actualizado.
2. La variante `www` redirige al apex canónico (`https://caminodeesperanzaguayabo.org/`).
3. Imágenes, logos, favicon, cambio ES/EN y enlaces externos siguen funcionando.
4. En DevTools → Network no hay recursos mixtos (`http://`) ni 404.
5. En **Settings → Pages** aparece el dominio con el check verde y **Enforce HTTPS** activo.

### 2.6 Problemas comunes

| Síntoma | Causa probable | Solución |
|---|---|---|
| GitHub no verifica el dominio | Registros `A`/`CNAME` incorrectos o aún no propagados | Revisa la tabla de 2.2 y espera la propagación; prueba con `Resolve-DnsName` |
| El certificado HTTPS no se emite | Proxy activo (Cloudflare) o DNS incompleto | Pon los registros en DNS only y espera; luego reactiva el proxy si lo necesitas |
| Imágenes/logos dan 404 | Quedó `base: '/site-ibce/'` o una subruta | Revisa `astro.config.mjs` y `dist/index.html`; con dominio la base debe ser `/` |
| Página 404 de GitHub | Pages sigue en "Deploy from a branch" o el workflow falló | Cambia Source a GitHub Actions y revisa el run en Actions |
| El dominio se pierde tras desplegar | El `CNAME` solo estaba en la rama `gh-pages` o no está versionado | Añade `src/landing/public/CNAME` y vuelve a desplegar |
