# Implementation Plan: Live Playlist Generation and Automatic Invidious Discovery

**Branch**: `005-live-playlist-invidious` | **Date**: 2027-01-01 | **Spec**: [spec.md](./spec.md)

**Note**: This template is filled in by the `/speckit.plan` command; its definition describes the execution workflow.

## Summary

Restructure the YouTube Playlist Builder so the playlist link and message are generated live
inside "Build your playlist" (no generate button, no separate "Generated playlist" block, no
iframe preview), move "Discover with Invidious" into that former block position, load
Invidious automatically on page open without a "Browse YouTube" button, and turn each
unrecognized line in the playlist input into an individual Invidious search term with manual
result selection.

## Technical Context

**Language/Version**: JavaScript (ES modules), no build step for app code; Eleventy 3.2.0 +
Nunjucks for templates (existing project stack)

**Primary Dependencies**: Eleventy 3.2.0, Playwright 1.66.1 (dev), Node >= 22 (tooling)

**Storage**: N/A (in-memory only; the site is static)

**Testing**: Node test runner for unit tests (`node --test`), Playwright Chromium for E2E tests

**Target Platform**: Web browser (Chromium), static hosting on GitHub Pages

**Project Type**: Static website / web tool (browser-only, client-side)

**Performance Goals**: Playlist link updates within 1 second of input (SC-001); each unrecognized
line's Invidious results appear within 5 seconds when the instance responds (SC-002)

**Constraints**: Static hosting on GitHub Pages; no backend; client-side only; GitHub Pages
base path `/webtools/`; constitution v1.0.0; existing YouTube/Invidious external boundaries

**Scale/Scope**: Restructuring of the existing `src/tools/playlist-builder.njk`,
`src/assets/js/playlist-builder.js`, and `src/assets/css/playlist-builder.css`, plus unit/E2E
test updates; no new tool pages or runtime dependencies.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. Static-First, Zero Backend**: PASS — all changes stay browser-only; no storage or
  secrets.
- **II. Central Configuration and Catalog Extensibility**: PASS — catalog entry and shared
  theme/layout unchanged.
- **III. Accessibility, Responsive Layout, and Theme Consistency**: PASS — labels, ARIA live
  regions, focus management, keyboard operation, and shared theme retained after layout change.
- **IV. Test-First Verification**: PASS — existing tests updated first to reflect live/layout
  behavior, then implementation; `npm test` must pass before merge.
- **V. Privacy and Safe Rendering**: PASS — `textContent`/safe attributes retained; no unsafe
  sinks or unvalidated URLs.

## Project Structure

### Documentation (this feature)

```text
specs/005-live-playlist-invidious/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

`contracts/` is not created: the feature exposes no new external interfaces.

### Source Code (repository root)

```text
src/
├── tools/
│   └── playlist-builder.njk       # Restructured: build block + always-open discovery block
├── assets/css/
│   └── playlist-builder.css       # Updated layout/styles (no iframe preview)
├── assets/js/
│   └── playlist-builder.js        # Live draft derivation, auto Invidious load, term sync
└── _data/
    └── tools.json                 # Unchanged

tests/
├── unit/                          # Existing unit tests (unchanged or extended)
└── e2e/
    ├── playlist-builder.spec.js   # Updated for live generation and new block layout
    └── invidious-browser.spec.js  # Updated for auto-load and term-driven search
```

**Structure Decision**: Modify the existing Playlist Builder files in place; do not introduce
new source directories or dependencies.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| None | — | — |
