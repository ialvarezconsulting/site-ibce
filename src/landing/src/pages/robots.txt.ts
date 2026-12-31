import type { APIRoute } from "astro";

/**
 * Genera `/robots.txt` a partir de `site` y `base` de `astro.config.mjs`,
 * para que la URL del sitemap se actualice sola al cambiar de dominio.
 */
export const GET: APIRoute = ({ site }) => {
  if (!site) {
    throw new Error(
      "Falta `site` en astro.config.mjs para generar robots.txt.",
    );
  }

  const base = import.meta.env.BASE_URL;
  const sitemapURL = new URL(`${base}sitemap-index.xml`, site).href;
  const body = `User-agent: *\nAllow: /\n\nSitemap: ${sitemapURL}\n`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
