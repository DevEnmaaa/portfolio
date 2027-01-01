# Pathline · Dependency Studio

**Alam de los Ángeles · Developer** — [Portfolio / Portafolio](https://alam-de-los-angeles.pages.dev/)

Original AI-assisted **demonstration project**, not client work. The sample is fictional. A dependency planner that computes the earliest ideal schedule and flags zero-slack work, not a promise of a delivery date.

## English

Pathline lets you add, edit and remove tasks, choose prerequisites, detect cycles, and see an instant critical-path schedule. A compact Gantt-like timeline shows start, finish, dependencies and slack alongside a critical-task count. Export an editable JSON plan or CSV report; use the JSON import to restore your plan after reloading.

### Start

Node.js 20+, no installation or external dependencies.

```bash
npm start
npm test
```

Open http://127.0.0.1:4176. The UI is Spanish. A fictional landing-page project loads initially. Modify it, clear the plan, or import a previously exported JSON file. The server binds to loopback only. You can set `PORT` if needed.

### How it works

Topological sorting (Kahn's algorithm) rejects cycles. A forward pass sets earliest start = maximum predecessor finish (or 0), finish = start + duration. A backward pass from the project duration assigns latest start and finish. Slack = latest finish − earliest finish; zero-slack tasks belong to at least one critical path. Unrelated jobs may run in parallel. All durations are abstract elapsed hours (1–200 integers per task), not business hours. Up to 60 tasks. The model is deterministic but does **not** allocate people or machines, add holidays, calculate uncertainty, or guarantee real dates.

- `engine.mjs`: validation, graph analysis, safe edits and file serialization.
- `app.mjs`: state in page memory, semantic DOM rendering with text nodes, interactive editor, and local file import/export.
- `index.html` / `styles.css`: responsive layout, visible keyboard focus, accessible controls, horizontally scrollable timeline.
- `serve.mjs`: loopback-only development server and explicit file allowlist.
- `tests/`: pure engine tests and entry module integration via simulated DOM (not a visual browser inspection).

The app processes data locally in memory, with no backend, external package or tracker. Reload resets the sample. Save JSON deliberately before leaving; the app does not encrypt exported files. Don't enter confidential client data in this demo.

## Español

Pathline es un planificador de dependencias con ruta crítica. Añade o modifica tareas, define los requisitos previos, visualiza el inicio/fin temprano y la holgura. Detecta ciclos y evita borrar una tarea que otras todavía necesitan. Importa o exporta JSON y exporta un reporte CSV.

Con Node.js 20 o superior ejecuta `npm start` y abre http://127.0.0.1:4176. Ejecuta `npm test` para las pruebas reproducibles de cálculo, ciclo, edición, eliminación, importación/exportación y la integración del módulo UI con DOM simulado.

El algoritmo ordena las tareas topológicamente y realiza una pasada hacia delante y otra hacia atrás para calcular los tiempos tempranos/tardíos; holgura cero significa que la tarea es crítica. Supone que trabajos independientes pueden realizarse a la vez y no considera recursos limitados, turnos, vacaciones ni riesgos. No constituye una garantía de plazo.

Demo desarrollada con asistencia de IA, no un encargo de cliente. Todos los ejemplos son ficticios. Los datos están en memoria local; guarda JSON antes de recargar. Sin backend, pagos, seguimiento, cuentas ni dependencias externas.
