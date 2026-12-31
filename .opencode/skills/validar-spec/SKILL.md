---
name: Validar spec
description: Valida una spec terminada del proyecto IBCE contra los cambios pendientes de commit (staged, unstaged y archivos nuevos), verificando alcance, criterios de aceptación, reglas de AGENTS.md y comandos de verificación. Solo audita; no modifica código ni hace commits.
---

# Validar spec terminada

Audita si los **cambios pendientes de commit** cumplen una spec concreta de `specs/` y las reglas del proyecto. Sirve como compuerta previa al commit.

## Entradas

- **Spec a validar**: ruta o nombre en `specs/` (ej. `specs/fase-2-diccionarios-y-datos.md` o «fase 2»).
- Si no se indica, listar `specs/*.md` y preguntar cuál.
- Si el árbol de trabajo está limpio (sin cambios pendientes), decirlo y preguntar si se desea validar el último commit (`git show --stat HEAD`).

## Reglas

- Responder en español.
- **Solo lectura sobre el código**: no editar archivos, no hacer `git add`, `git commit`, `git restore` ni `git stash`.
- Ejecutar comandos de build/validación sí está permitido (no cambian el código fuente; `dist/` y `.astro/` están ignorados).
- Basar cada veredicto en evidencia real (archivo, línea, salida de comando). No asumir que algo cumple sin comprobarlo.
- No leer binarios pesados ni `context/mock-up/landing/index.html` completo: usar `Select-String`/`grep` o rangos de líneas.

## Flujo de trabajo

1. **Estado de Git y alcance de los cambios**
   - Leer la spec completa, `AGENTS.md` y, si aplica, la(s) spec(s) de fases anteriores referenciadas.
   - `git status --short` y `git diff --stat` (staged y unstaged). Listar también archivos nuevos sin trackear.
   - Confirmar que el conjunto de cambios corresponde a la fase de la spec:
     - ¿Todos los archivos del «Dentro de alcance» existen y están modificados/creados?
     - ¿Hay archivos modificados fuera del alcance de la spec o cambios no relacionados? Marcarlos.
     - ¿Se tocó algo en `context/` o `steps.md`? Debe ser cero.
     - ¿Se añadieron dependencias en `package.json` no permitidas por la spec?
2. **Comprobación de requisitos de la spec**
   - Revisar el diff y los archivos resultantes contra las secciones de arquitectura/contratos: nombres de archivos, exports, tipos, claves de diccionarios, constantes, URLs literales, atributos `data-*`, etc.
   - Verificar puntos clave de `AGENTS.md` cuando la spec los cite: bilingüe ES/EN sin textos huérfanos, contraste WCAG, sin `box-shadow` ni degradados, sin teléfono/WhatsApp/correo, URLs oficiales exactas, sin rutas a `context/` en el código, ninguna edición en `context/`.
   - Buscar patrones prohibidos con `Select-String`/`grep` sobre el código relevante (por ejemplo `box-shadow`, `linear-gradient`, `innerHTML`, `tel:`, `mailto:`, `whatsapp`, `context/`).
3. **Ejecutar la verificación de la spec**
   - Correr los comandos de la sección «Verificación» desde `src/landing/` (PowerShell 5.1): `npm run build`, `npm run check:content`, y las comprobaciones complementarias indicadas.
   - Inspeccionar el artefacto si la spec lo pide (ej. `dist/index.html` con `Select-String`).
4. **Recorrer criterios de aceptación**
   - Evaluar **cada** criterio numerado de la spec como ✅ (cumple, con evidencia), ⚠️ (cumple con observación) o ❌ (incumple, con detalle del fallo y archivo/línea).
5. **Informe final**
   - Veredicto global: **✅ APROBADA** (lista para commit), **⚠️ APROBADA CON OBSERVACIONES** o **❌ RECHAZADA**.
   - Tabla de criterios de aceptación: `# | Criterio | Estado | Evidencia`.
   - Alcance: archivos esperados presentes / faltantes / fuera de alcance / cambios en `context/`.
   - Resultado de comandos (código de salida y resumen; pegar errores relevantes).
   - Incumplimientos y correcciones concretas sugeridas (sin aplicarlas).
   - Si está aprobada: resumen de cambios listos para commit y mensaje sugerido (`feat: ...`). No ejecutar el commit.
