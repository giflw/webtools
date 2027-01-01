# Quickstart & Validation Guide: Internationalization (en, pt, es)

**Feature**: `specs/007-internationalization`  
**Date**: 2027-01-01

This guide defines how to run, build, and prove the feature end-to-end. Data shapes and
translation rules live in [data-model.md](./data-model.md).

## Prerequisites

- Node.js 22 or newer and npm.
- Playwright Chromium installed with `npx playwright install chromium`.

## Setup

```bash
npm ci
npx playwright install chromium
```

## Run Locally

```bash
npm run build   # Eleventy builds src/ into _site/ and copies assets/i18n/
npm run serve   # Eleventy dev server, default http://localhost:9000/
```

- Open `http://localhost:9000/` with browser locales `en`, `pt`, `pt-BR`, `es`, `es-MX`, or an
  unsupported locale.

## Automated Verification

```bash
npm run test:unit   # Node built-in test runner: locale resolution and key fallback
npm run test:e2e    # Playwright Chromium: locale auto-selection, selector, navigation, fallback
npm test            # unit + E2E + build verification
```

Expected:
- Unit tests pass for locale resolution (query, regional variants, unsupported fallback) and
  English key fallback with no raw key leakage.
- Playwright tests pass for `en`, `pt`, `es` across the home page and tool pages, native-spelling
  labels, in-visit language persistence, and no horizontal scroll at 360–1920 px.
- All existing English E2E tests continue to pass under the default `en-US` locale.

## Manual Validation Scenarios

### 1. Automatic locale selection (US1 / FR-001–FR-004, FR-007 / SC-001, SC-002)

1. Set the browser locale to Portuguese (`pt` or `pt-BR`) and open the home page: the header,
   catalog, and catalog tool names/descriptions appear in Portuguese.
2. Open each tool page: headings, labels, help text, and buttons appear in Portuguese.
3. Repeat with Spanish (`es`, `es-MX`) and an unsupported locale: Spanish and English fallback
   respectively, with no raw translation keys shown.

### 2. Header language selector (US2 / FR-005, FR-006, FR-008 / SC-003, SC-004)

1. In the shared header, confirm the selector shows exactly **English**, **Português**, and
   **Español** and marks the active language.
2. Choose **Español**: visible text updates immediately and `document.documentElement.lang` is
   `es`.
3. Navigate to another tool page: Spanish remains active via the URL language parameter.
4. Resize from 360 px to 1920 px in each language: no horizontal scrolling, labels and focus
   remain usable, and contrast meets WCAG 2.1 AA.
5. Run `BASE_PATH=/webtools/ npm run build` and confirm translation JSON and internal links
   resolve under `/webtools/`.

## Expected Traceability

| Scenario | Spec coverage |
|----------|---------------|
| Locale auto-selection and English fallback | US1, FR-001, FR-003, FR-007, SC-001, SC-002 |
| Per-tool and global JSON resources | US1, FR-002, FR-004 |
| Native-spelling header selector and persistence | US2, FR-005, FR-006, SC-003 |
| Responsive/accessibility/no regressions | US2, FR-008, SC-004 |
