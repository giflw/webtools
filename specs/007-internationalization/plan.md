# Implementation Plan: Internationalization (en, pt, es)

**Branch**: `007-internationalization` | **Date**: 2027-01-01 | **Spec**: [spec.md](./spec.md)

**Note**: This template is filled in by the `/speckit.plan` command; its definition describes the execution workflow.

## Summary

Add browser-locale-driven English, Portuguese, and Spanish translations to the shared site
shell, home page, and all tool pages using global per-language JSON for shared strings and one
JSON file per tool per language, plus a header language selector labelled in native spelling.

## Technical Context

**Language/Version**: JavaScript (ES modules), no build step for app code; Eleventy 3.2.0 +
Nunjucks for templates (existing project stack)

**Primary Dependencies**: Eleventy 3.2.0, Playwright 1.66.1 (dev), Node >= 22 (tooling)

**Storage**: N/A (session-only in-memory state and URL language parameter; no cookies,
localStorage, backend, or stored user data)

**Testing**: Node test runner for unit tests (`node --test`), Playwright Chromium for E2E tests

**Target Platform**: Web browser (Chromium), static hosting on GitHub Pages

**Project Type**: Static website / web tool (browser-only, client-side)

**Performance Goals**: Active-language text rendered within 1 second of page load (SC-001)

**Constraints**: Static hosting on GitHub Pages; no backend; client-side only; GitHub Pages
base path `/webtools/`; constitution v1.0.0; native-spelling labels `English`, `Português`,
`Español`

**Scale/Scope**: Shared base layout, home page, catalog data rendering, all tool pages, new
i18n client module and per-language JSON resources, plus unit/E2E test updates.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. Static-First, Zero Backend**: PASS — static JSON assets loaded by the browser; no
  backend or storage.
- **II. Central Configuration and Catalog Extensibility**: PASS — site identity/theme and
  catalog remain in `_data`; adding a tool adds its own translation files without changing the
  shared layout.
- **III. Accessibility, Responsive Layout, and Theme Consistency**: PASS — selector labels in
  native spelling, `lang` attribute updates, keyboard operation, WCAG 2.1 AA contrast, no
  horizontal scroll under longer translations.
- **IV. Test-First Verification**: PASS — E2E locale/selection tests written first;
  `npm test` must pass before merge.
- **V. Privacy and Safe Rendering**: PASS — translated strings applied with `textContent`
  and safe attributes, never `innerHTML`.

## Project Structure

### Documentation (this feature)

```text
specs/007-internationalization/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

`contracts/` is not created: the feature exposes no external interfaces.

### Source Code (repository root)

```text
src/
├── _includes/layouts/base.njk   # Header language selector + data-i18n attributes + i18n script
├── index.njk                    # data-i18n attributes on home/catalog strings
├── tools/
│   ├── playlist-builder.njk     # data-i18n attributes (English matches current text)
│   └── base64-tool.njk          # data-i18n attributes (English matches current text)
├── assets/
│   ├── i18n/                    # Static JSON resources (passthrough via Eleventy)
│   │   ├── site.en.json         # Shared shell, home, catalog entries, language selector
│   │   ├── site.pt.json
│   │   ├── site.es.json
│   │   ├── playlist-builder.en.json
│   │   ├── playlist-builder.pt.json
│   │   ├── playlist-builder.es.json
│   │   ├── base64-tool.en.json
│   │   ├── base64-tool.pt.json
│   │   └── base64-tool.es.json
│   └── js/
│       ├── lib/i18n.js          # Locale detection, resource loading, key lookup/fallback, apply
│       └── i18n-boot.js         # Early inline/module bootstrap (lang + query param)
└── _data/
    ├── site.json                # Unchanged
    └── tools.json               # Unchanged (IDs used as translation keys)

tests/
├── unit/i18n.test.mjs           # Locale resolution, flat-key fallback, interpolation
└── e2e/i18n.spec.js             # Locale auto-selection, selector, fallback, navigation
```

**Structure Decision**: Client-side translation application from static JSON assets with
`data-i18n` markup in existing templates; shared theme, catalog registration, and tool logic
remain intact.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| None | — | — |
