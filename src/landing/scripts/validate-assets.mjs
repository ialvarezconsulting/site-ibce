import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { IMAGES, LOGOS } from "../src/data/assets.ts";
import { es, en } from "../src/data/content.ts";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const publicDir = resolve(scriptDir, "..", "public");

const errors = [];

const EXPECTED_IMAGE_KEYS = ["hero", "worship", "pastor", "entrance"];
const EXPECTED_LOGO_KEYS = ["color", "black", "white"];
const EXPECTED_WIDTHS = [640, 960, 1280, 1600];

const EXPECTED_IMAGE_BASES = [
  "nosotros_20",
  "nosotros_13",
  "pastos_danilo_wife",
  "nosotros_16",
];

const EXPECTED_LOGOS = [
  "IBCE-COLOR.svg",
  "IBCE-BLACK.svg",
  "IBCE-WHITE.svg",
];

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function sameKeys(actual, expected) {
  const a = Object.keys(actual).sort();
  const b = [...expected].sort();
  return JSON.stringify(a) === JSON.stringify(b);
}

/**
 * Comprueba que una ruta pública empiece por el prefijo esperado, no
 * referencie `context/` ni `..`, y resuelva a un archivo dentro de
 * `src/landing/public/`.
 */
function resolvePublicFile(url, expectedPrefix, label) {
  if (typeof url !== "string" || url.trim() === "") {
    errors.push(`${label}: ruta vacía o no es texto.`);
    return null;
  }
  if (!url.startsWith(expectedPrefix)) {
    errors.push(`${label}: "${url}" no empieza por ${expectedPrefix}.`);
    return null;
  }
  if (url.includes("context/") || url.includes("..")) {
    errors.push(`${label}: "${url}" contiene "context/" o "..".`);
    return null;
  }
  const resolved = resolve(publicDir, "." + url);
  const rel = relative(publicDir, resolved);
  if (rel.startsWith("..") || isAbsolute(rel)) {
    errors.push(`${label}: "${url}" sale de src/landing/public/.`);
    return null;
  }
  if (!existsSync(resolved)) {
    errors.push(`${label}: "${url}" no existe en src/landing/public/.`);
    return null;
  }
  return resolved;
}

function parseSrcset(srcset, label) {
  if (typeof srcset !== "string" || srcset.trim() === "") {
    errors.push(`${label}: srcset vacío.`);
    return [];
  }
  return srcset
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((candidate) => {
      const pieces = candidate.split(/\s+/);
      const url = pieces[0];
      const descriptor = pieces[1] ?? "";
      if (!url || !descriptor) {
        errors.push(`${label}: entrada de srcset inválida: "${candidate}".`);
      }
      return { url, descriptor };
    });
}

// 1. Existencia y contenido no vacío de los 12 WebP y 3 SVG esperados.
const expectedWebp = EXPECTED_IMAGE_BASES.flatMap((base) =>
  EXPECTED_WIDTHS.map((width) => ({
    name: `${base}-${width}w.webp`,
    path: join(publicDir, "images", `${base}-${width}w.webp`),
  })),
);
for (const file of expectedWebp) {
  if (!existsSync(file.path)) {
    errors.push(`Falta el WebP esperado: public/images/${file.name}.`);
    continue;
  }
  if (statSync(file.path).size === 0) {
    errors.push(`WebP vacío: public/images/${file.name}.`);
  }
}
for (const name of EXPECTED_LOGOS) {
  const filePath = join(publicDir, "logos", name);
  if (!existsSync(filePath)) {
    errors.push(`Falta el SVG esperado: public/logos/${name}.`);
    continue;
  }
  if (statSync(filePath).size === 0) {
    errors.push(`SVG vacío: public/logos/${name}.`);
  }
}

// 2. Firmas de archivo: RIFF....WEBP en WebP y `<svg` en logos.
for (const file of expectedWebp) {
  if (!existsSync(file.path) || statSync(file.path).size === 0) continue;
  const header = readFileSync(file.path).subarray(0, 12);
  const riff = header.subarray(0, 4).toString("ascii") === "RIFF";
  const webp = header.subarray(8, 12).toString("ascii") === "WEBP";
  if (!riff || !webp) {
    errors.push(
      `Firma WebP inválida en public/images/${file.name}: se esperaba RIFF....WEBP.`,
    );
  }
}
for (const name of EXPECTED_LOGOS) {
  const filePath = join(publicDir, "logos", name);
  if (!existsSync(filePath) || statSync(filePath).size === 0) continue;
  const content = readFileSync(filePath, "utf8");
  if (!/<svg/i.test(content)) {
    errors.push(`El logo public/logos/${name} no contiene <svg.`);
  }
}

// 3. Claves exactas de IMAGES y LOGOS.
if (!isPlainObject(IMAGES)) {
  errors.push("IMAGES debe ser un objeto.");
}
if (!isPlainObject(LOGOS)) {
  errors.push("LOGOS debe ser un objeto.");
}

if (isPlainObject(IMAGES) && !sameKeys(IMAGES, EXPECTED_IMAGE_KEYS)) {
  errors.push(
    `IMAGES debe tener exactamente las claves ${EXPECTED_IMAGE_KEYS.join(", ")}; tiene ${Object.keys(IMAGES).join(", ")}.`,
  );
}
if (isPlainObject(LOGOS) && !sameKeys(LOGOS, EXPECTED_LOGO_KEYS)) {
  errors.push(
    `LOGOS debe tener exactamente las claves ${EXPECTED_LOGO_KEYS.join(", ")}; tiene ${Object.keys(LOGOS).join(", ")}.`,
  );
}

// 4, 5, 6 y 7. Contrato de cada imagen y cada logo.
if (isPlainObject(IMAGES)) {
  for (const key of EXPECTED_IMAGE_KEYS) {
    const image = IMAGES[key];
    const label = `IMAGES.${key}`;
    if (!isPlainObject(image)) {
      errors.push(`${label}: no existe o no es un objeto.`);
      continue;
    }

    // 4. Rutas válidas y existentes.
    resolvePublicFile(image.src, "/images/", `${label}.src`);

    const candidates = parseSrcset(image.srcset, `${label}.srcset`);
    const descriptors = [];
    for (const { url, descriptor } of candidates) {
      resolvePublicFile(url, "/images/", `${label}.srcset`);
      descriptors.push(descriptor);
    }

    // 5. Descriptores exactos y src de 1280w.
    const expectedDescriptors = EXPECTED_WIDTHS.map((w) => `${w}w`);
    const actualSorted = [...descriptors].sort();
    const expectedSorted = [...expectedDescriptors].sort();
    if (
      actualSorted.length !== expectedSorted.length ||
      actualSorted.some((value, index) => value !== expectedSorted[index])
    ) {
      errors.push(
        `${label}.srcset: descriptores esperados ${expectedDescriptors.join(", ")}; actuales ${descriptors.join(", ") || "(ninguno)"}.`,
      );
    }
    if (typeof image.src !== "string" || !image.src.endsWith("-1280w.webp")) {
      errors.push(
        `${label}.src: "${image.src}" no corresponde a la variante -1280w.webp.`,
      );
    }

    // 6. Dimensiones intrínsecas.
    if (!Number.isInteger(image.width) || image.width <= 0) {
      errors.push(`${label}.width: debe ser un entero positivo (${image.width}).`);
    }
    if (!Number.isInteger(image.height) || image.height <= 0) {
      errors.push(
        `${label}.height: debe ser un entero positivo (${image.height}).`,
      );
    }

    // 7. Estrategia de carga y alt.
    if (key === "hero") {
      if (image.loading !== "eager") {
        errors.push(`${label}.loading: debe ser "eager" (${image.loading}).`);
      }
      if (image.fetchpriority !== "high") {
        errors.push(
          `${label}.fetchpriority: debe ser "high" (${image.fetchpriority}).`,
        );
      }
      if (image.altKey !== null) {
        errors.push(
          `${label}.altKey: el hero es decorativo y debe ser null (${image.altKey}).`,
        );
      }
    } else {
      if (image.loading !== "lazy") {
        errors.push(`${label}.loading: debe ser "lazy" (${image.loading}).`);
      }
      if (typeof image.altKey !== "string" || image.altKey.trim() === "") {
        errors.push(`${label}.altKey: debe ser una clave presente en es/en.images.`);
      } else {
        if (!Object.prototype.hasOwnProperty.call(es.images, image.altKey)) {
          errors.push(
            `${label}.altKey: "${image.altKey}" no existe en es.images.`,
          );
        }
        if (!Object.prototype.hasOwnProperty.call(en.images, image.altKey)) {
          errors.push(
            `${label}.altKey: "${image.altKey}" no existe en en.images.`,
          );
        }
      }
    }
  }
}

if (isPlainObject(LOGOS)) {
  for (const key of EXPECTED_LOGO_KEYS) {
    resolvePublicFile(LOGOS[key], "/logos/", `LOGOS.${key}`);
  }
}

if (errors.length > 0) {
  console.error(`Validación de assets falló con ${errors.length} error(es):`);
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log(
  "Assets validados correctamente (16 WebP, 3 SVG, rutas, srcset, dimensiones, carga y alt).",
);
