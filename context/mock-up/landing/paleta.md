# Propuesta 05 — «Editorial Minimalista» · Guía de color y estilo

**Archivo de prototipo:** `context/mock-up/landing/index.html`
**Referencia estética:** sobriedad editorial contemporánea inspirada en *realitysf.com* y *realityla.com*.
**Principio rector:** fondo amplio y tipografía legible con acentos de marca muy puntuales.

---

## 1. Paleta oficial y regla de proporción

La gran mayoría de la pantalla (**85 %–90 %**) permanece en fondo `#f9fcfa` con tipografía `#06100a`.

| Rol | Hex | RGB | Proporción | Uso permitido |
|---|---|---|---|---|
| **Fondo principal** | `#f9fcfa` | `249, 252, 250` | 85–90 % | Lienzo general, encabezado fijo y texto claro en el footer |
| **Texto principal** | `#06100a` | `6, 16, 10` | Estructura | Tipografía principal, enlaces activos, texto sobre `#56bb7c`, fondo del footer |
| **Primario** | `#56bb7c` | `86, 187, 124` | Mínimo (1–3 %) | Botón pequeño «Registrar visita», indicador mínimo de sección, acento puntual |
| **Acento** | `#c69673` | `198, 150, 115` | Mínimo (2–4 %) | Líneas divisoras `1px solid`, puntos sutiles, subrayados y encabezados del footer |

> **Nota:** el color secundario de marca (`#d89fbf`) no se utiliza en esta propuesta para mantener la sobriedad editorial.

### Variantes de soporte tipográfico (legibilidad WCAG AA/AAA)

| Rol | Hex | RGB | Uso |
|---|---|---|---|
| **Tinta atenuada (fondo claro)** | `#4a5850` | `74, 88, 80` | Párrafos secundarios, pies de foto, navegación en reposo |
| **Acento legible (fondo claro)** | `#8c6142` | `140, 97, 66` | Etiquetas de categoría y fechas pequeñas sobre `#f9fcfa` |
| **Texto atenuado (footer oscuro)** | `#a8bbb0` | `168, 187, 176` | Cita institucional, notas y marcadores de posición sobre `#06100a` |

---

## 2. Contraste WCAG calculado

Todos los ratios fueron verificados con fórmula de luminancia relativa WCAG 2.1:

| Combinación | Ratio | Nivel | Decisión de uso |
|---|---|---|---|
| `#06100a` sobre `#f9fcfa` | **18.72:1** | AAA | Texto principal |
| `#f9fcfa` sobre `#06100a` | **18.72:1** | AAA | Footer oscuro |
| `#06100a` sobre `#56bb7c` | **8.10:1** | AAA | Obligatorio en botones y detalles con fondo verde |
| `#f9fcfa` sobre `#56bb7c` | **2.31:1** | Falla | **Prohibido** (nunca texto blanco sobre verde) |
| `#c69673` sobre `#06100a` | **7.38:1** | AAA | Encabezados y acentos del footer |
| `#c69673` sobre `#f9fcfa` | **2.54:1** | Falla en texto | Solo `1px solid`, puntos y subrayados decorativos |
| `#8c6142` sobre `#f9fcfa` | **5.21:1** | AA | Etiquetas pequeñas y fechas sobre fondo claro |
| `#4a5850` sobre `#f9fcfa` | **7.25:1** | AAA | Cuerpo secundario y pies de foto |
| `#a8bbb0` sobre `#06100a` | **9.57:1** | AAA | Texto secundario en el footer |

---

## 3. Tipografía

| Rol | Fuente | Características |
|---|---|---|
| **Títulos / Display** | **Newsreader** (Google Fonts) | Serifa editorial cálida, pesos 400 y 500, con tamaños ópticos (`opsz`) |
| **Cuerpo / UI** | **DM Sans** (Google Fonts) | Sans-serif legible y serena, con `tabular-nums` en horarios |
| **Respaldo** | `Georgia, serif` / `system-ui, sans-serif` | Garantiza consistencia sin conexión |

---

## 4. Estructura y fotografía

- **Navegación superior:** limpia, en texto, sin menú de hamburguesa en escritorio (`≥ 768px`). Selector bilingüe `ES / EN` persistente en `localStorage`.
- **Inicio (Hero):** bloque editorial con el nombre de la iglesia, frase centrada en Cristo, horarios visibles de inmediato y fotografía principal real a ancho completo / *full-bleed* (`context/images/gallery/nosotros_20.png`).
- **Identidad y comunidad:** dos columnas complementarias (*Qué creemos* y *Historia y liderazgo*) sin numeración ni puntos de color decorativos, separadas por espacio en blanco.
- **Ministerios y Obra social:** listas editoriales en filas con divisores `1px`, datos de impacto integrados en párrafo editorial (sin fila de KPIs), y par fotográfico asimétrico (`nosotros_13.jpg` en `16/10` junto a `nosotros_16.jpg` en `4/5`) con color natural.
- **Footer:** fondo `#06100a` con texto `#f9fcfa`, cita institucional, horarios, dirección con enlace a Google Maps, canales oficiales (Facebook y formulario de visitas) y aviso breve de seguridad (sin teléfono/WhatsApp ni correo público).

---

## 5. Lineamientos de uso

- Mantener superficies planas (sin `box-shadow` ni degradados) y el contraste de `#06100a` sobre `#56bb7c`.
- Conservar la navegación simple y estática, con la fotografía real como protagonista visual.
