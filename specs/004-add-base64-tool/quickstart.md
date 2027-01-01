# Quickstart & Validation Guide: Base64 Encoder/Decoder Tool with Matrix Green Accent

**Feature**: `specs/004-add-base64-tool`  
**Date**: 2027-01-01

This guide defines how to run, build, and prove the feature end-to-end. Data shapes and
constraints live in [data-model.md](./data-model.md).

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
- Open `http://localhost:9000/tools/base64-tool/` for the new tool.

## Automated Verification

```bash
npm run test:unit   # Node built-in test runner: Base64 conversion and validation
npm run test:e2e    # Playwright Chromium: catalog entry, tool UI, accent scope
npm test            # unit + E2E + build verification
```

Expected:
- Unit tests pass for UTF-8 text (including emoji and non-Latin scripts), standard Base64
  encoding/decoding, invalid Base64 rejection, whitespace trimming, and empty input.
- All Playwright E2E tests pass; the catalog spec picks up the new tool from `tools.json`, and
  the Base64 spec covers encoding, decoding, invalid input, copy, keyboard/responsive behavior,
  and matrix green accent scope.
- `_site/index.html` and `_site/tools/base64-tool/index.html` exist after `npm run build`.

## Manual Validation Scenarios

### 1. Encode, Decode, Validate, and Copy (US1 / FR-001–FR-006 / SC-001–SC-003)

1. Build/serve the site and open the home page: expect a **Base64 Encoder/Decoder** catalog
   card with name, description, and link; select it.
2. On `/tools/base64-tool/`, enter `Hello, world! 🌍` with encode selected: expect
   `SGVsbG8sIHdvcmxkISDwn4yN` and a working copy control with status feedback.
3. Switch to decode with that Base64 string: expect the exact original text restored (round
   trip).
4. Enter malformed Base64 (for example `!!!not-base64!!!`): expect a clear error and no
   decoded output.
5. Clear input: expect neither output nor error.
6. Operate the tool by keyboard only at 360 px and 1920 px widths: labels, focus, and controls
   remain usable without horizontal scrolling.

### 2. Matrix Green Accent Scope (US2 / FR-007 / SC-004)

1. On the Base64 tool page, confirm links, buttons, and focus indicators use matrix green and
   accent text meets WCAG 2.1 AA contrast in both light and dark system modes.
2. Open `/tools/playlist-builder/`: confirm its YouTube red accent is unchanged.
3. Open the home page: confirm its black-and-white monochrome palette is unchanged.
4. Run `BASE_PATH=/webtools/ npm run build` and confirm all internal links and assets resolve
   under `/webtools/`.

## Expected Traceability

| Scenario | Spec coverage |
|----------|---------------|
| Catalog registration and dedicated tool page | US1, FR-001, SC-001, SC-003 |
| UTF-8 encode/decode and strict validation | US1, FR-002, FR-003, FR-004, SC-002 |
| Copy control and accessibility/responsive | US1, FR-005, FR-006 |
| Matrix green accent scoped to Base64 tool | US2, FR-007, SC-004 |
