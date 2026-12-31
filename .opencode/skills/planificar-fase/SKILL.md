---
name: Planificar fase
description: Planea una fase del proyecto IBCE a partir de un archivo de pasos (steps.md) y un número de fase, y genera la spec correspondiente en specs/. Solo planea; no implementa código ni modifica context/.
---

# Planificar fase

Convierte la descripción de una fase de `steps.md` (o del md de pasos indicado) en una **spec de implementación** en `specs/`, con el mismo nivel de detalle y formato que las specs existentes.

## Entradas

- **Número de fase**: entero (ej. `3`).
- **Archivo de pasos**: por defecto `steps.md` en la raíz. Si el usuario pasa otro `.md`, usarlo.
- Si falta el número o el archivo no existe, preguntar antes de continuar (listar los `.md` disponibles en la raíz si aplica).

## Reglas

- Responder en español.
- **Solo planificar**: el único archivo que se crea/edita es la spec en `specs/`. No tocar código, `steps.md`, `AGENTS.md` ni nada dentro de `context/`.
- No inventar datos institucionales, enlaces, horarios ni textos: todo sale de `AGENTS.md`, `context/iglesia-ibce.md`, `context/mock-up/landing/` o las specs previas.
- Mantener las restricciones del proyecto: bilingüe ES/EN, contraste WCAG (texto `#06100a` sobre `#56bb7c`), superficies planas (sin `box-shadow` ni degradados), sin teléfono/WhatsApp/correo público, solo enlaces oficiales.
- No leer binarios pesados ni `context/mock-up/landing/index.html` completo: usar rangos de líneas (`read` con `offset`/`limit` o `grep`).

## Flujo de trabajo

1. **Leer contexto del proyecto**
   - `AGENTS.md` (reglas, paleta, datos oficiales, assets).
   - La sección de la fase pedida en el md de pasos (y su "Fuentes de verdad" / "Orden recomendado").
   - Listar `specs/` y leer al menos la spec de la fase anterior (`fase-(N-1)-*.md`) para respetar contratos, estilos y dependencias.
   - Revisar el estado actual del código en `src/landing/` (inventario de archivos, `git log --oneline -5`, `git status --short`) para saber qué existe y no planear sobre supuestos falsos.
2. **Investigar solo lo necesario**
   - Consultar las fuentes de verdad relevantes para esa fase: maqueta por rangos, `paleta.md`, `iglesia-ibce.md`, assets/logos/fotos si la fase los usa.
   - Si la fase depende de otra no completada, indicarlo en el encabezado de la spec y en dependencias.
3. **Redactar la spec** con la plantilla `references/spec-template.md` (relativa a esta skill):
   - Encabezado con proyecto, fase (N de total), depende de / habilita, fuentes de verdad y restricción sobre `context/`.
   - Objetivo numerado y concreto.
   - Alcance: "Dentro de alcance" y "Fuera de alcance (fases posteriores)" explícitos.
   - Contratos/arquitectura detallados cuando aplique: rutas de archivos, estructuras de datos/TS, tablas de atributos o props, fragmentos de código ilustrativos, valores literales exactos.
   - Criterios de aceptación numerados y verificables.
   - Comandos de verificación reales para PowerShell 5.1 en `src/landing/` (ej. `npm run build`, `npm run check:content`) y comprobaciones con `Select-String` / `git status`.
   - Riesgos y decisiones que resuelvan ambigüedades de la fase.
4. **Guardar** en `specs/fase-<N>-<slug>.md`, con slug en kebab-case descriptivo en español (ej. `fase-3-assets-e-imagenes.md`).
   - Si ya existe una spec para esa fase, no sobrescribirla sin confirmación del usuario; mostrar la existente y preguntar.
5. **Cerrar** informando:
   - Ruta generada.
   - Resumen del alcance y límites.
   - Supuestos y preguntas abiertas, si los hay.

## Plantilla

Leer `references/spec-template.md` en el directorio de esta skill antes de redactar y usar sus secciones y convenciones.

## Prohibido en esta skill

- Implementar cambios de código o ejecutar builds.
- Crear commits o modificar el índice de Git.
- Modificar, mover o borrar archivos de `context/` o `steps.md`.
