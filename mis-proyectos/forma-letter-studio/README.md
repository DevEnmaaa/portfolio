# Forma · Letter Studio

**Alam de los Ángeles · Developer** — [Portfolio / Portafolio](https://alam-de-los-angeles.pages.dev/)

An original local-first demonstration built with AI assistance. This is not client work; every sample is fictional. The application has no backend, third-party dependency, analytics, credentials, or accounts.

## English

Forma transforms structured form input into an editable Word document. Draft a formal request, donation request, or delivery confirmation; inspect the letter while you type, then export a genuine `.docx` with WordprocessingML text and formatting. This is a document drafting tool, not a legal template or electronic-signature product.

### Start

Node.js 20+ is required. No installation or package download.

```bash
npm start
```

Open http://127.0.0.1:4174. Use **Cargar ejemplo** to populate the fictitious demonstration, edit the fields, then press **Descargar Word**. You may also begin with empty fields. The app interface is Spanish. `PORT` can override the local port.

```bash
npm test
```

The built-in Node test runner also executes the actual browser entry module against a lightweight simulated DOM (not a real visual browser). It checks required/optional fields, date and length boundaries, Unicode/control sanitization, template selection, escaping, CRC32, ZIP central-directory offsets, OOXML package structure, filenames and invalid exports.

### Architecture

- `index.html`: accessible, semantic editor and live draft.
- `styles.css`: responsive two-column workspace and small-screen layout.
- `app.mjs`: in-memory form handling, example/reset, safe text nodes, explicit download.
- `engine.mjs`: pure template composition, validation, XML creation, and an uncompressed ZIP writer with valid CRC32 and central directory. Microsoft Word documents are OOXML ZIP packages, not images or renamed text files.
- `serve.mjs`: loopback-only dev server, explicit file allowlist and restrictive Content Security Policy.
- `tests/engine.test.mjs`: repeatable independent logic and packaging tests.
- `tests/app.test.mjs`: entry-point integration harness for preview, form, validation, download and reset.

The preview approximates letter layout. Word/LibreOffice determine actual line wrapping and pagination. Long letters may span pages; the text remains editable. Names are plain text, not electronic signatures. Data stays in page memory and disappears on reload; there is no storage or transmission by the app. Do not use sensitive data in demos, especially on shared devices.

## Español

Forma convierte datos estructurados en cartas Word editables. Incluye tres plantillas (solicitud formal, donación y confirmación de entrega), campos requeridos y opcionales, vista previa en vivo, indicador de avance, ejemplo ficticio, reinicio confirmado y exportación DOCX real. El contenido se procesa en memoria sin servidor externo.

Con Node.js 20 o posterior, ejecuta `npm start` y abre http://127.0.0.1:4174. Pulsa **Cargar ejemplo**, modifica los campos y elige **Descargar Word**. No necesitas instalar dependencias. Las pruebas automáticas se ejecutan con `npm test`, incluida una prueba del módulo de interfaz con DOM simulado (no una inspección visual del navegador).

La lógica está separada de la interfaz: `engine.mjs` valida los datos, compone el contenido y genera XML/ZIP; `app.mjs` muestra la vista previa y activa la descarga. `serve.mjs` ofrece un servidor de desarrollo en localhost. El documento utiliza párrafos editables, formato A4 y márgenes de 2 cm. La vista previa es aproximada: Word puede paginar de forma distinta. La firma es texto de nombre/cargo, no firma electrónica.

Proyecto de demostración desarrollado con asistencia de IA, no un encargo real. Todos los datos de ejemplo son ficticios. No utiliza pagos, seguimiento, dependencias externas ni cuentas. Evita introducir información confidencial.
