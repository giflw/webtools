# Implementation Plan: Base64 Encoder/Decoder Tool with Matrix Green Accent

**Branch**: `004-add-base64-tool` | **Date**: 2027-01-01 | **Spec**: [spec.md](./spec.md)

**Note**: This template is filled in by the `/speckit.plan` command; its definition describes the execution workflow.

## Summary

Add a dedicated Base64 encoder/decoder tool page registered in the catalog, with pure UTF-8
Base64 conversion, strict decode validation, clipboard copy with fallback, and a matrix green
accent scoped to that tool page only.

## Technical Context

**Language/Version**: JavaScript (ES modules), no build step for app code; Eleventy 3.2.0 +
Nunjucks for templates (existing project stack)

**Primary Dependencies**: Eleventy 3.2.0, Playwright 1.66.1 (dev), Node >= 22 (tooling)

**Storage**: N/A (in-memory only; the site is static)

**Testing**: Node test runner for unit tests (`node --test`), Playwright Chromium for E2E tests

**Target Platform**: Web browser (Chromium), static hosting on GitHub Pages

**Project Type**: Static website / web tool (browser-only, client-side)

**Performance Goals**: A visitor can encode or decode and copy a result in under 15 seconds
(SC-001); no horizontal scroll from 360 px through 1920 px

**Constraints**: Static hosting on GitHub Pages; no backend; client-side only; GitHub Pages
base path `/webtools/`; constitution v1.0.0; matrix green accent scoped to the Base64 tool
page only (other pages keep YouTube red / home monochrome)

**Scale/Scope**: One new catalog tool page, its pure conversion logic, page-scoped CSS, tests,
and README documentation; no new runtime dependencies.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. Static-First, Zero Backend**: PASS — static Eleventy output; conversion runs in the
  browser; no storage, analytics, or secrets.
- **II. Central Configuration and Catalog Extensibility**: PASS — add one catalog entry in
  `src/_data/tools.json` and one tool page under `src/tools/`; no shared layout/theme changes.
- **III. Accessibility, Responsive Layout, and Theme Consistency**: PASS — page-scoped matrix
  green accent with WCAG 2.1 AA contrast in light and dark modes; labels, live regions,
  keyboard operation, and no horizontal scroll required.
- **IV. Test-First Verification**: PASS — Node unit tests for conversion/validation and
  Playwright E2E tests for the tool UI; `npm test` must pass before merge.
- **V. Privacy and Safe Rendering**: PASS — user text rendered with `textContent`; no unsafe
  sinks or unvalidated user-controlled URLs.

## Project Structure

### Documentation (this feature)

```text
specs/004-add-base64-tool/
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
├── index.njk            # Home page (monochrome palette unchanged)
├── tools/
│   ├── playlist-builder.njk   # Existing tool (YouTube red accent unchanged)
│   └── base64-tool.njk        # New tool page (/tools/base64-tool/)
├── assets/css/
│   ├── theme.css              # Shared theme + dark mode overrides (unchanged)
│   ├── home.css               # Home-only monochrome palette (unchanged)
│   ├── playlist-builder.css
│   └── base64-tool.css        # Page-scoped matrix green accent + tool layout
├── assets/js/
│   ├── playlist-builder.js
│   ├── base64-tool.js         # DOM wiring for the new tool
│   └── lib/
│       └── base64.js          # Pure encode/decode and validation
└── _data/
    ├── site.json
    └── tools.json             # Catalog (new Base64 entry added)

tests/
├── unit/
│   └── base64.test.mjs
└── e2e/
    ├── catalog.spec.js        # Data-driven; picks up new catalog entry
    └── base64-tool.spec.js
```

**Structure Decision**: The feature adds one tool page and its dedicated module/stylesheet/tests
to the existing static site; shared theme and existing tools are unchanged.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| None | — | — |
