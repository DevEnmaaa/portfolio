# LedgerMatch · CSV reconciliation

**Alam de los Ángeles · Developer** — [Portfolio / Portafolio](https://alam-de-los-angeles.pages.dev/)

An original local-first demo created with AI assistance. This is **not client work**. Sample names and transactions are fictional. No banking connection, account, backend, analytics, or third-party dependencies.

## English

Match invoice and payment records by exact normalized reference, exact integer cents, and a configurable date tolerance. Only reconcile mutually unique pairs; duplicate candidates stay flagged for manual review. The workspace supports file uploads or pasted CSV, example data, totals, filters, validation, and downloadable CSV. Values must all use the same currency; the app does not convert currencies or confirm a real bank deposit. It does not reconcile partial or aggregated payments.

### Run

Requires Node.js 20+. No installation or dependency download.

```bash
npm start
```

Open http://127.0.0.1:4175. Click **Usar ejemplo ficticio**, or import/paste two CSV files. Set the date tolerance and click **Conciliar archivos**. Filter the review table and **Exportar CSV** for the full report (including items not visible in the current filter).

Required columns (comma-separated; header case-insensitive): `reference,date,amount`; optional `name`. Use UTF-8, real calendar dates `YYYY-MM-DD`, decimal point and no currency symbol/grouping, positive amounts, max 2,000 rows and 1 MB per file. References are trimmed, NFKC-normalized and case-insensitive. Quoted fields and escaped quotes are supported.

```csv
reference,date,amount,name
INV-001,2026-12-30,1250.00,Fictional business
```

Run the tests with `npm test`. The test suite includes the actual browser entry module with a **simulated DOM**, not visual browser QA. It verifies parsing, numeric exactness, calendar dates, matching, reciprocal uniqueness, ambiguity, CSV output (including text formula neutralization), import, filters, reset, stale result invalidation, and download.

### Architecture

- `engine.mjs`: strict CSV parsing, integer cents, UTC day calculations, indexed reciprocal matching and export. Each matched payment is used once.
- `app.mjs`: file loading, in-memory data, safe text-node rendering, filtering and explicit CSV download.
- `index.html` and `styles.css`: accessible, responsive, two-stage workspace.
- `serve.mjs`: loopback-only server with explicit asset allowlist and Content Security Policy (no external connections).

All data lives in the browser's page memory and is cleared on reload or reset. The local server does not receive CSV contents. Review files before sharing; exported reports may contain input data.

## Español

Concilia facturas y pagos de dos CSV locales utilizando coincidencia de referencia normalizada, importe exacto en centavos y tolerancia de fecha. Solo confirma parejas únicas en ambos archivos; los duplicados quedan **ambiguos**. Incluye importación o pegado de texto, ejemplo ficticio, totales, filtros, errores y exportación CSV completa.

Con Node.js 20+, ejecuta `npm start` y abre http://127.0.0.1:4175. Pulsa **Usar ejemplo ficticio** o importa tus propios CSV, luego **Conciliar archivos**. Ejecuta `npm test` para repetir las pruebas. La integración de interfaz usa un DOM simulado; no sustituye una inspección visual real del navegador.

Cabeceras requeridas: `reference,date,amount`; `name` es opcional. Usa fechas AAAA-MM-DD, importes positivos con punto decimal, una sola moneda, hasta 2,000 registros y 1 MB por archivo. No convierte monedas, no verifica depósitos bancarios y no concilia pagos parciales ni agrupados. No sustituye una revisión contable. Los datos permanecen en memoria de la página; revisa el CSV antes de compartirlo. Ejemplo completamente ficticio.
