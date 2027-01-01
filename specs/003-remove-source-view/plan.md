# Implementation Plan: Remove Source View Tool

**Branch**: `003-remove-source-view` | **Date**: 2027-01-01 | **Spec**: [spec.md](./spec.md)

**Note**: This template is filled in by the `/speckit.plan` command; its definition describes the execution workflow.

## Summary

Remove the Source View tool from the catalog and the published static site, including its
dedicated page, stylesheet, client module, tests, and documentation references, while
retaining the home page's black-and-white palette and leaving all remaining tools unchanged.

## Technical Context

**Language/Version**: JavaScript (ES modules), no build step for app code; Eleventy 3.2.0 +
Nunjucks for templates (existing project stack)

**Primary Dependencies**: Eleventy 3.2.0, Playwright 1.66.1 (dev), Node >= 22 (tooling)

**Storage**: N/A (in-memory only; the site is static)

**Testing**: Node test runner for unit tests (`node --test`), Playwright Chromium for E2E tests

**Target Platform**: Web browser (Chromium), static hosting on GitHub Pages

**Project Type**: Static website / web tool (browser-only, client-side)

**Performance Goals**: No performance regression; published site has zero broken internal
links or missing assets (SC-003)

**Constraints**: Static hosting on GitHub Pages; no backend; client-side only; GitHub Pages
base path `/webtools/`; constitution v1.0.0 principles

**Scale/Scope**: Removal of one tool and its dedicated assets/tests/docs from the existing
static site; no new source directories or dependencies.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. Static-First, Zero Backend**: PASS — removal produces static files only; no backend or
  secrets introduced.
- **II. Central Configuration and Catalog Extensibility**: PASS — the tool catalog remains in
  `src/_data/tools.json` with one registration per remaining tool.
- **III. Accessibility, Responsive Layout, and Theme Consistency**: PASS — home page
  monochrome palette and shared theme are retained; remaining pages unchanged.
- **IV. Test-First Verification**: PASS — obsolete Source View tests are removed and the full
  `npm test` suite (unit + E2E + build) must pass.
- **V. Privacy and Safe Rendering**: PASS — removal reduces the browser-facing surface; no
  unsafe DOM sinks introduced.

## Project Structure

### Documentation (this feature)

```text
specs/003-remove-source-view/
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
├── index.njk            # Home page (black-and-white palette retained)
├── tools/
│   └── playlist-builder.njk
├── assets/css/
│   ├── theme.css       # Shared theme + dark mode overrides
│   ├── home.css        # Home-only monochrome palette (retained)
│   └── playlist-builder.css
├── assets/js/
│   ├── playlist-builder.js
│   └── lib/
│       ├── youtube.js
│       ├── invidious.js
│       ├── playlist-state.js
│       └── message.js
└── _data/
    ├── site.json
    └── tools.json      # Catalog (Source View entry removed)

tests/
├── unit/               # Source View unit test removed
└── e2e/                # Source View E2E spec removed; catalog spec updated
```

**Structure Decision**: The feature deletes the existing Source View tool files and updates
existing catalog/docs/test files in place; no new source directories are introduced.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| None | — | — |
