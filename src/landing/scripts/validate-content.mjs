import { es, en, dictionaries, getDictionary, isLang } from "../src/data/content.ts";
import { LINKS, MEETING_SCHEDULE, SITE } from "../src/data/site.ts";

const errors = [];

const EXPECTED_LINKS = {
  mapsPlace:
    "https://www.google.com/maps/place/Iglesia+B%C3%ADblica+Camino+de+Esperanza/@10.7016837,-85.2250672,17z/data=!4m6!3m5!1s0x8f755c4ecfbd6e27:0x1124288e4fe24a47!8m2!3d10.7021264!4d-85.2238343!16s%2Fg%2F11c1pdxk9j?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D",
  mapsEmbed:
    "https://www.google.com/maps?q=10.7021264,-85.2238343&z=16&output=embed",
  mapsDirections:
    "https://www.google.com/maps/dir/?api=1&destination=10.7021264,-85.2238343",
  facebook: "https://www.facebook.com/IglesiaBiblicaCaminodeEsperanza",
  welcomeForm:
    "https://docs.google.com/forms/d/e/1FAIpQLScOfvXhiLUKsv11nsDPHeYaNmFvrRtczR_CFmcIkvU9SclyNw/viewform",
  doIt: "https://doitcenterfoundation.com/",
  misionActivacion: "https://missionactivation.org/",
  arbolDeVida: "https://arboldevida.camp/",
  beyondTheKnown: "https://www.beyondtheknown.org/",
  bancoDeAlimentos: "https://bancodealimentos.or.cr/",
};

const HTML_PATTERN = /<[a-z/][^>]*>/i;
const EMAIL_PATTERN = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/;
const FORBIDDEN_PATTERNS = [
  { name: "tel:", pattern: /tel:/i },
  { name: "mailto:", pattern: /mailto:/i },
  { name: "whatsapp", pattern: /whatsapp/i },
  { name: "correo electrónico", pattern: EMAIL_PATTERN },
];

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function collectShape(value, path = "") {
  const shape = [];
  if (Array.isArray(value)) {
    shape.push(`${path}[] (${value.length})`);
    value.forEach((item, index) => {
      shape.push(...collectShape(item, `${path}[${index}]`));
    });
  } else if (isPlainObject(value)) {
    for (const key of Object.keys(value).sort()) {
      const keyPath = path ? `${path}.${key}` : key;
      shape.push(keyPath);
      shape.push(...collectShape(value[key], keyPath));
    }
  }
  return shape;
}

function walkStrings(value, path, visit) {
  if (typeof value === "string") {
    visit(value, path);
  } else if (Array.isArray(value)) {
    value.forEach((item, index) => walkStrings(item, `${path}[${index}]`, visit));
  } else if (isPlainObject(value)) {
    for (const key of Object.keys(value)) {
      walkStrings(value[key], path ? `${path}.${key}` : key, visit);
    }
  }
}

// 1. Paridad de claves y estructura entre es y en.
const esShape = collectShape(es, "es");
const enShape = collectShape(en, "en").map((entry) => entry.replace(/^en/, "es"));
if (esShape.length !== enShape.length) {
  errors.push(
    `Paridad de claves: es tiene ${esShape.length} entradas y en tiene ${enShape.length}.`,
  );
}
for (let i = 0; i < Math.max(esShape.length, enShape.length); i += 1) {
  if (esShape[i] !== enShape[i]) {
    errors.push(
      `Paridad de claves: diferencia en posición ${i}: "${esShape[i] ?? "(falta)"}" vs "${enShape[i] ?? "(falta)"}".`,
    );
    break;
  }
}

// Verificación de exports y helpers del diccionario.
if (dictionaries.es !== es || dictionaries.en !== en) {
  errors.push("dictionaries debe apuntar exactamente a es y en.");
}
if (getDictionary("es") !== es || getDictionary("en") !== en) {
  errors.push("getDictionary no devuelve el diccionario correcto.");
}
if (isLang("es") !== true || isLang("en") !== true || isLang("fr") !== false) {
  errors.push("isLang no valida correctamente los idiomas.");
}

// 2 y 5. Strings vacíos, HTML embebido, innerHTML y patrones de contacto prohibidos.
const scanTargets = [
  ["content.es", es],
  ["content.en", en],
  ["site.SITE", SITE],
  ["site.LINKS", LINKS],
  ["site.MEETING_SCHEDULE", MEETING_SCHEDULE],
];

for (const [root, value] of scanTargets) {
  walkStrings(value, root, (str, path) => {
    if (str.trim() === "") {
      errors.push(`String vacío en ${path}.`);
    }
    if (HTML_PATTERN.test(str) || /innerhtml/i.test(str)) {
      errors.push(`HTML o innerHTML embebido en ${path}: ${JSON.stringify(str)}`);
    }
    if (/\b(TODO|TBD)\b/.test(str)) {
      errors.push(`Placeholder TODO/TBD en ${path}: ${JSON.stringify(str)}`);
    }
    for (const { name, pattern } of FORBIDDEN_PATTERNS) {
      if (pattern.test(str)) {
        errors.push(`Patrón de contacto prohibido (${name}) en ${path}: ${JSON.stringify(str)}`);
      }
    }
  });
}

// 3. URLs oficiales exactas.
const linkKeys = Object.keys(LINKS).sort();
const expectedLinkKeys = Object.keys(EXPECTED_LINKS).sort();
if (JSON.stringify(linkKeys) !== JSON.stringify(expectedLinkKeys)) {
  errors.push(
    `LINKS debe tener exactamente las claves ${expectedLinkKeys.join(", ")}; tiene ${linkKeys.join(", ")}.`,
  );
}
for (const [key, expectedUrl] of Object.entries(EXPECTED_LINKS)) {
  if (LINKS[key] !== expectedUrl) {
    errors.push(
      `LINKS.${key} no coincide con la URL oficial.\n  esperado: ${expectedUrl}\n  actual:   ${LINKS[key]}`,
    );
  }
}

// 4. Horario oficial exacto.
const expectedSchedule = [
  { id: "sunday", time: "9:00 a.m.", children: true },
  { id: "wednesday", time: "7:00 p.m.", children: false },
];
const scheduleSnapshot = MEETING_SCHEDULE.map((entry) => ({
  id: entry.id,
  time: entry.time,
  children: entry.children,
}));
if (JSON.stringify(scheduleSnapshot) !== JSON.stringify(expectedSchedule)) {
  errors.push(
    `MEETING_SCHEDULE no coincide con el horario oficial.\n  esperado: ${JSON.stringify(expectedSchedule)}\n  actual:   ${JSON.stringify(scheduleSnapshot)}`,
  );
}

if (errors.length > 0) {
  console.error(`Validación de contenido falló con ${errors.length} error(es):`);
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log("Contenido validado correctamente (paridad es/en, HTML, URLs, horario y contacto).");
