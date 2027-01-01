# Quickstart & Validation Guide: Remove Source View Tool

**Feature**: `specs/003-remove-source-view`  
**Date**: 2027-01-01

This guide defines how to run, build, and prove the removal end-to-end. Constraints on the
remaining catalog live in [data-model.md](./data-model.md).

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
npm run build   # Eleventy builds src/ into _site/
npm run serve   # Eleventy dev server, default http://localhost:9000/
```

- Open `http://localhost:9000/` for the catalog home page.
- Verify `/tools/source-view/` is not published as a tool page.

## Automated Verification

```bash
npm run test:unit   # Node built-in test runner
npm run test:e2e    # Playwright Chromium with mocked external endpoints
npm test            # unit + E2E + build verification
```

Expected:
- All remaining unit tests pass; the Source View unit test no longer exists.
- All Playwright E2E tests pass; `tests/e2e/catalog.spec.js` verifies that the home page lists
  only the remaining tools and that the home page monochrome palette is still applied.
- `_site/index.html` and `_site/tools/playlist-builder/index.html` exist; no
  `_site/tools/source-view/index.html` or Source View-only assets are generated.

## Manual Validation Scenarios

### 1. Catalog and Removed Page (US1 / FR-001, FR-002, FR-006 / SC-001, SC-002)

1. Build/serve the site and open the home page.
2. Expect only the **YouTube Playlist Builder** catalog card; no **Source View** entry or link.
3. Request `/tools/source-view/`: expect no tool page, form, or source-view functionality.
4. Inspect `README.md` and published pages: no documentation advertises the Source View tool.

### 2. Remaining Tool, Palette, and Links (US1 / FR-003–FR-005 / SC-003, SC-004)

1. Open `/tools/playlist-builder/` and confirm the manual form, generated playlist link,
   embedded Invidious mode, and message/copy behavior work as before.
2. On the home page, confirm the black-and-white inspired palette is still applied (grayscale
   tokens in both light and dark modes).
3. Run `BASE_PATH=/webtools/ npm run build` and confirm every internal link and asset under
   `/webtools/` resolves with no broken references.

## Expected Traceability

| Scenario | Spec coverage |
|----------|---------------|
| Catalog removal and absence of dedicated page | US1, FR-001, FR-002, SC-001, SC-002 |
| Remaining tools unchanged | US1, FR-003, SC-004 |
| Home palette retained | US1, FR-004 |
| Link/asset integrity and docs | US1, FR-005, FR-006, SC-003 |
