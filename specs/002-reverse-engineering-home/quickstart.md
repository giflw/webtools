# Quickstart & Validation Guide: Reverse Engineering and Home with Black-and-White Palette

**Feature**: `specs/002-reverse-engineering-home`  
**Date**: 2026-12-31

This guide defines how to run, build, and prove the feature end-to-end. Implementation details and data shapes live in [data-model.md](./data-model.md).

## Prerequisites

- Node.js 22 or newer and npm (development environment verified with Node 26 / npm 11).
- A current desktop or mobile browser (Chromium-based browser used for automated E2E).
- Network access is optional for automated tests (external endpoints are mocked); manual source-view validation needs internet access or a locally served fixture HTML file.
- For local browser tests, Playwright Chromium is installed with `npx playwright install chromium` (CI uses `npx playwright install --with-deps chromium`).

## Setup

```bash
npm ci          # or: npm install, before a lockfile exists
npx playwright install chromium
```

## Run Locally

```bash
npm run build   # Eleventy builds src/ into _site/
npm run serve   # Eleventy dev server, default http://localhost:9000/
```

- Open `http://localhost:9000/` for the catalog home page.
- Open the source view tool page (registered in the catalog like the other tools).
- Build output is plain static files under `_site/`; no server runtime is required in production.
- To preview the GitHub Pages project base path: `BASE_PATH=/webtools/ npm run build`, then serve `_site/` under a `/webtools/` prefix and confirm links/assets still resolve.

## Automated Verification

```bash
npm run test:unit   # Node built-in test runner: source-view parsing, HTML extraction
npm run test:e2e    # Playwright Chromium with mocked target responses
npm test            # unit + E2E + build verification (as wired in package scripts)
```

Expected:
- Unit tests pass for target URL validation (empty/whitespace-only, unsupported scheme), extraction of external CSS/JS resources from HTML, exclusion of inline style/script blocks, and handling of unreachable or non-HTML responses.
- All Playwright tests pass without contacting real target URLs.
- `_site/index.html` and `_site/tools/source-view/index.html` exist after `npm run build`; no broken internal links or missing assets.
- GitHub Actions workflow runs verification on pull requests and deploys `_site/` to GitHub Pages on `main`.

## Manual Validation Scenarios

### 1. Source View (US1 / FR-002–FR-006 / SC-001, SC-003)

1. Build/serve the site and open the home page; confirm the source view tool appears in the catalog with its name and description, and its page is reachable.
2. On the source view tool page, leave the target URL empty and request the source view: expect a clear validation message and no source displayed.
3. Enter a target URL (for example a public webpage or a locally served fixture HTML file) and request the source view: expect the raw HTML of the response displayed.
4. Confirm the extracted resource list: external stylesheet hrefs and external script srcs are listed; inline style/script blocks are not listed.
5. Confirm no script executed: no page-level side effects (for example no new DOM elements, no navigation) beyond the source view display.
6. Use an unreachable URL (for example a URL with a closed port) and a URL returning a non-HTML response (for example a JSON endpoint): expect a clear error and no source displayed.
7. Use a URL with an unsupported scheme (for example `data:`) and a whitespace-only URL: expect a validation message.

### 2. Home Page Black-and-White Palette (US2 / FR-007, FR-008 / SC-002, SC-004)

1. Open the home page and verify all surfaces, text, and accents use only black, white, and gray tones.
2. Open a tool page (for example the playlist builder) and verify it keeps the standard light theme (does not use the black-and-white palette).

## Expected Traceability

| Scenario | Spec coverage |
|----------|---------------|
| Source view tool registration and page | US1, FR-002, FR-001 |
| Raw HTML display without script execution | US1, FR-003, FR-004, FR-006 |
| Extracted external CSS/JS resources only | US1, FR-004, FR-006 |
| Validation errors (empty URL, unsupported scheme) | US1, FR-005 |
| Unreachable / non-HTML target | US1, FR-005 |
| Home page monochrome palette | US2, FR-007, FR-008 |
| Tool pages keep standard light theme | US2, FR-008 |
