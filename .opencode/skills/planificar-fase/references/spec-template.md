# Plantilla de spec — proyecto IBCE

Usar esta estructura y tono (español técnico, conciso, verificable). Las secciones entre corchetes son guía y se eliminan al redactar.

```markdown
# Spec — Fase N: [Título corto]

**Proyecto:** Sitio web IBCE (Astro) — `src/landing/`
**Fase:** N de 7 (`steps.md`)
**Depende de:** Fase N-1 (`specs/fase-(N-1)-[slug].md`) — [qué aporta]
**Habilita:** Fases [N+1]–7 ([temas])

---

## 1. Objetivo

[2–5 puntos numerados con el resultado concreto de la fase.]

**Fuentes de verdad:** [archivos de `context/`, `AGENTS.md`, specs previas].
**Restricción:** no modificar ni borrar nada dentro de `context/`.

---

## 2. Alcance

### Dentro de alcance
- [Archivos exactos a crear/modificar/eliminar.]
- [Comportamientos, contratos o valores literales.]

### Fuera de alcance (fases posteriores)
- [Lo que pertenece a otras fases, con la fase entre paréntesis.]

---

## 3. [Arquitectura / Tokens / Contratos / Esquema]

[Tablas, árboles de archivos, bloques de código con valores exactos, interfaces TS,
nombres de props, atributos `data-*`, URLs literales. Todo lo que haga la
implementación inequívoca.]

---

## 4. [Contrato con otras fases / Integración]

[Solo si aplica: qué consumen o exponen los componentes, scripts o datos.]

---

## 5. Criterios de aceptación

1. [Criterio verificable con evidencia.]
2. ...

---

## 6. Verificación

```powershell
cd src/landing
npm run build
```

[Comprobaciones complementarias con Select-String / git status y resultado esperado.]

---

## 7. Riesgos y decisiones

- **[Tema]:** [decisión tomada y motivo].
```
