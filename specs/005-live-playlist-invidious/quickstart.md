# Quickstart & Validation Guide: Live Playlist Generation and Automatic Invidious Discovery

**Feature**: `specs/005-live-playlist-invidious`  
**Date**: 2027-01-01

This guide defines how to run, build, and prove the feature end-to-end. Client-side state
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

- Open `http://localhost:9000/tools/playlist-builder/`.

## Automated Verification

```bash
npm run test:unit   # Node built-in test runner: parsing, state, Invidious, message helpers
npm run test:e2e    # Playwright Chromium with mocked Invidious endpoints
npm test            # unit + E2E + build verification
```

Expected:
- All unit tests pass without changes to pure parsing/state/Invidious helpers.
- Playwright tests pass with mocks for `api.invidious.io` and the selected host; they cover live
  link updates, the consolidated "Build your playlist" block, always-open Invidious discovery,
  per-unrecognized-line searches, manual result addition, and all fallback states.
- `_site/tools/playlist-builder/index.html` exists; no "Browse YouTube" toggle or iframe preview
  controls remain.

## Manual Validation Scenarios

### 1. Live Link and Consolidated Layout (US1 / FR-001–FR-005 / SC-001, SC-003)

1. Open `/tools/playlist-builder/`: confirm no "Generate playlist" button, no separate
   "Generated playlist" block, no iframe playlist preview, and no "Browse YouTube" button.
2. Confirm "Discover with Invidious" is the second block, visible without any toggle.
3. Enter a title and two valid YouTube links/IDs one per line: the playlist link and message
   appear immediately inside "Build your playlist" without clicking anything.
4. Edit the title or entries: the link and message update immediately; invalid and duplicate
   summaries stay in sync.

### 2. Automatic Invidious and Unrecognized-Line Searches (US2 / FR-006–FR-009 / SC-002)

1. On page load, confirm public Invidious instances load automatically and a host is selected.
2. Enter `lofi beats` and `chill synth` on separate lines alongside a valid YouTube link:
   Invidious automatically searches each unrecognized line as its own term with separate
   result tabs; the valid link still generates the playlist link live.
3. Select a result from a term's tab and add it manually: the video is appended to the playlist
   and the live playlist link updates; no video is added without selecting it.
4. Edit or delete one unrecognized line: its search term/results update or disappear without
   stale results.
5. Simulate an instance or search failure: a clear error with retry appears while the live
   playlist link from recognized entries keeps working.

## Expected Traceability

| Scenario | Spec coverage |
|----------|---------------|
| Live link generation without button | US1, FR-001, FR-005, SC-001 |
| Consolidated build block and moved discovery block | US1, FR-002, FR-003, FR-004, SC-003 |
| Automatic Invidious load and no toggle button | US2, FR-006, FR-009 |
| Per-unrecognized-line searches and manual selection | US2, FR-007, FR-008, SC-002 |
| Accessibility, theme, and regression checks | US1/US2, SC-004, SC-005 |
