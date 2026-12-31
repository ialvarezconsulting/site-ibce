---
name: Ejecutar spec
description: Ejecuta una spec concreta de specs/ en el proyecto IBCE implementando exactamente su alcance y verificando todos sus criterios de aceptación. No valida specs ajenas ni hace commits sin pedirlo.
---

# Ejecutar spec

Implementa una spec específica del proyecto IBCE respetando su alcance, contratos y criterios de aceptación.

## Entradas

- **Spec a ejecutar**: ruta o nombre en `specs/` (ej. `specs/fase-2-diccionarios-y-datos.md` o «fase 2»).
- Si no se indica, listar `specs/*.md` y preguntar cuál. Si hay ambigüedad de rutas, resolver por coincidencia única.

## Reglas

- Responder en español.
- Leer la spec **completa** y `AGENTS.md` antes de tocar código.
- Implementar **solo** lo que está en «Dentro de alcance»; no adelantar «Fuera de alcance».
- No modificar ni borrar nada en `context/` ni en `steps.md`.
- No añadir dependencias npm salvo que la spec lo autorice explícitamente.
- Cumplir siempre: bilingüe ES/EN, WCAG (`#06100a` sobre `#56bb7c`, acentos según `AGENTS.md`), superficies planas (sin `box-shadow` ni degradados), sin teléfono/WhatsApp/correo público, URLs oficiales exactas de `AGENTS.md`.
- No leer binarios pesados ni `context/mock-up/landing/index.html` completo: usar rangos de líneas / `grep`.
- No hacer `git commit` ni `git add` salvo que el usuario lo pida expresamente al terminar.
- Si la spec es contradictoria, depende de una fase incompleta o falta una fuente de verdad, detenerse y reportar en vez de inventar.

## Flujo de trabajo

1. **Preparación**
   - Leer la spec, sus dependencias citadas y `AGENTS.md`.
   - Registrar `git status --short` inicial para distinguir cambios previos del usuario y no pisarlos.
   - Verificar que existen los archivos/prerrequisitos de las fases anteriores que la spec mencione.
   - Revisar las fuentes de verdad referenciadas solo en lo necesario para la fase.
2. **Implementación**
   - Crear/modificar archivos exactamente según alcance, contratos y nombres de la spec.
   - Mantener el estilo, estructura y patrones del código existente (`src/landing/`).
   - Si la spec incluye validadores, scripts npm, tipos, diccionarios o atributos `data-*`, implementarlos literales y completos.
   - Ante una decisión no cubierta por la spec, elegir la opción más conservadora y documentarla en el reporte final.
3. **Verificación**
   - Ejecutar los comandos de la sección «Verificación» de la spec desde `src/landing/` (PowerShell 5.1), y los validadores que la spec defina (`npm run check:content`, `npm run build`, etc.).
   - Repetir y corregir hasta que pasen.
   - Recorrer los «Criterios de aceptación» uno por uno con evidencia concreta (archivo, comando o salida).
   - Comprobar `git status --short context` vacío y que no haya rutas/imports a `context/` en el código.
4. **Cierre**
   - Informar en el chat (no modificar la spec):
     - Archivos creados/modificados/eliminados.
     - Checklist de criterios de aceptación: ✅/❌ con evidencia breve.
     - Resultado de los comandos de verificación.
     - Desviaciones, decisiones tomadas y pendientes.
   - No hacer commit. Si se pidió, proponer mensaje convencional (`feat: ...`) antes de ejecutarlo.
