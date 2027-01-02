# Chromaseam · Contrast Lab

**Alam de los Ángeles · Developer** — [Portfolio / Portafolio](https://alam-de-los-angeles.pages.dev/)

Original AI-assisted demonstration; not client work. All presets are fictional design samples. No dependencies, accounts, external assets, analytics or backend.

## English

A local color contrast lab for designers and frontend developers. Enter an opaque sRGB hex text/background pair (3 or 6 digits), evaluate four WCAG text contrast thresholds without rounding, preview both text sizes, swap colors or choose a black/white foreground suggestion. Download reusable CSS custom properties or export/import versioned JSON.

### Run

Requires Node.js 20+; no installation required.

```sh
npm start
npm test
```

Visit http://127.0.0.1:4177, or set PORT if the port is busy. The server binds to loopback, serves only the four browser assets, and disallows outbound connections via CSP. UI in Spanish. The page starts with the sample palette; export JSON before leaving to save a pair.

### Architecture and limits

- engine.js: pure functions, opaque 3/6-digit hex normalization, sRGB transfer function, relative luminance and contrast; threshold checks use full precision. For each solid background, chooses whichever of black and white has higher contrast.
- app.js: actual input events, preset navigation, validated local JSON (10 KB limit), download CSS and JSON, accessible visible text status, safe text DOM output.
- index.html / styles.css: responsive editorial design, semantic sections, labels, visible focus, textual pass/fail results, and an intentionally live preview that may fail contrast.
- serve.cjs: development server, loopback binding, explicit file allowlist, CSP.
- tests/: engine and actual entry script with a simulated DOM, using Node's built-in test runner.

Text contrast reference: [W3C WCAG 2.2 — Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [Contrast (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html), [relative luminance](https://www.w3.org/WAI/WCAG21/Understanding/relative-luminance.html). The formula compares the lighter/darker relative luminances, each with 0.05 added. Evaluates only two solid opaque sRGB colors, not transparency, gradients, images, non-text UI contrast, typography, or complete WCAG conformance. Browser preview is not an accessibility audit.

## Español

Laboratorio local para comprobar el contraste de colores de texto y fondo. Escribe #RGB o #RRGGBB opacos, mide la relación, compara los cuatro umbrales AA/AAA de contraste de texto, intercambia tonos, aplica la mejor alternativa entre negro y blanco, y exporta variables CSS o un JSON que puedes importar después.

Con Node.js 20+ ejecuta `npm start` y abre http://127.0.0.1:4177. `npm test` ejecuta pruebas reproducibles del cálculo, validación, umbrales, importación/exportación y eventos reales del módulo de interfaz con DOM simulado.

La herramienta usa luminancia relativa sRGB y evalúa los límites sin redondear; los decimales visibles son solo presentación. Texto grande se refiere a 18 pt normales o 14 pt en negrita, aproximadamente 24 y 18.67 CSS px. No analiza transparencias, degradados, imágenes ni la conformidad integral de accesibilidad. El ejemplo se reinicia al recargar, guarda JSON si quieres conservarlo. El proceso sucede en tu navegador, sin enviar datos ni almacenar información fuera de él.

Demo original desarrollada con asistencia de IA; no es un encargo de cliente.
