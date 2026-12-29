# ScopeGuard · Project change lab

A zero-dependency, local-first scope impact dashboard for freelancers and delivery teams. ScopeGuard keeps approved changes separate from proposed requests, making the cost of new work visible before a decision.

**Demonstration project developed with AI assistance.** All sample names and figures are fictional; this is not client work. The calculations are indicative, not a contract, financial advice or a scheduling guarantee.

**Alam de los Ángeles · Developer** — [Portfolio](https://alam-de-los-angeles.pages.dev/)

## English

### Features

- Editable project baseline: original budget, baseline hours, weekly capacity, and reserve for changes.
- Create, edit, approve, reject, reopen and remove change requests.
- Instant committed cost, pending exposure, remaining reserve, and estimated timeline.
- An all-pending-approved scenario that is explicitly separate from the committed estimate.
- Search, filter and sort by cost or hours.
- Local browser storage with graceful fallback if storage is unavailable.
- CSV export that protects spreadsheet cells against formula injection.
- Responsive dark interface, accessible form labels, keyboard focus, reduced-motion styles.

### Run

Requires Node.js 20+; there is no install step.

```bash
npm start
```

Open http://127.0.0.1:4173 in your browser. The server binds only to the loopback interface. The demo begins with five fictional requests; all edits are local and persist in this browser. Reset replaces your local workspace after explicit confirmation; export first if you need the data.

```bash
npm test
```

18 unit tests cover calculations, status transitions, reserve overruns, immutable updates, validation, query ordering/filtering, CSV injection mitigation and malformed persisted data. No external services, dependencies, API keys or accounts.

### Architecture

- `index.html`: semantic dashboard and accessible request editor.
- `styles.css`: responsive visual design, including mobile layouts and reduced motion.
- `engine.mjs`: pure validation, cost and scenario logic. Testable independently from the browser.
- `app.mjs`: UI integration, local persistence, actions and export; render text with safe DOM APIs.
- `serve.mjs`: loopback static development server. Explicit file allowlist; no production server claim.
- `tests/engine.test.mjs`: Node's built-in test runner.

### Formula and assumptions

```
Request cost = estimated hours × hourly rate × (1 + contingency% / 100)
Committed cost = original budget + approved change costs
Scenario cost = committed cost + pending change costs
Estimated weeks = (base hours + approved hours [+ pending hours for scenario]) / weekly capacity
Reserve remaining = original reserve − approved change costs
```

Rejected requests are excluded from both the committed and pending scenarios. Money is expressed in USD and rounded to two decimals per request. Capacity is a simple effort estimate, not a calendar, staffing forecast or delivery commitment. Contingency affects cost only, not the timeline.

Privacy: the app stores data in this browser's local storage, not a backend; local storage is not encryption. Avoid entering confidential client information. Export is explicit and client-side; nothing is uploaded.

## Español

ScopeGuard es un panel local para calcular el impacto de cambios de alcance en proyectos freelance. Puedes gestionar cambios pendientes, aprobados y rechazados, y comparar un escenario de aprobación sin mezclarlo con el alcance ya acordado.

### Funciones

- Configura presupuesto, horas iniciales, capacidad semanal y reserva.
- Añade, modifica, aprueba, rechaza, reabre o elimina solicitudes.
- Calcula presupuesto comprometido, exposición pendiente, saldo de reserva y duración estimada.
- Busca, filtra, ordena y exporta CSV.
- Conserva datos en este navegador; no usa servidores externos, dependencias, claves ni cuentas.

### Uso

Con Node.js 20 o superior:

```bash
npm start
npm test
```

Abre http://127.0.0.1:4173. No necesitas instalar paquetes. Los 18 tests de lógica se ejecutan con el runner de Node. Los datos de muestra son ficticios; los resultados son orientativos y no constituyen contratos, presupuestos finales ni garantía de fecha de entrega.

El almacenamiento local no está cifrado: no incluyas información confidencial. La exportación CSV y el reinicio son acciones explícitas del usuario.

**Alam de los Ángeles · Developer** — [Portafolio](https://alam-de-los-angeles.pages.dev/)
