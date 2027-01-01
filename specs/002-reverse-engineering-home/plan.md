# Implementation Plan: Reverse Engineering and Home with Black-and-White Palette

**Branch**: `002-reverse-engineering-home` | **Date**: 2026-12-31 | **Spec**: [spec.md](./spec.md)

**Note**: This template is filled in by the `/speckit.plan` command; its definition describes the execution workflow.

## Summary

The feature adds a source-view tool page (a new tool registered in the catalog like the other tools) that fetches a target URL and displays its raw HTML plus external CSS/JS resources without executing scripts, and applies a black-and-white inspired palette to the existing home page only.

## Technical Context

**Language/Version**: JavaScript (ES modules), no build step for app code; Eleventy 3.2.0 + Nunjucks for templates (existing project stack)

**Primary Dependencies**: Eleventy 3.2.0, Playwright 1.66.1 (dev), Node >= 22 (tooling)

**Storage**: N/A (in-memory only; the site is static)

**Testing**: Node test runner for unit tests (`node --test`), Playwright Chromium for E2E tests

**Target Platform**: Web browser (Chromium), static hosting on GitHub Pages

**Project Type**: Static website / web tool (browser-only, client-side)

**Performance Goals**: The source view responds within 2 seconds (SC-001); invalid source-view requests are explained within 1 second (SC-003)

**Constraints**: Static hosting on GitHub Pages; no backend; client-side only; GitHub Pages base path `/webtools/`; existing theme tokens from `src/_data/site.json`

**Scale/Scope**: Single feature on the existing webtools site; adds a new source-view tool page (registered in the catalog like the other tools) and applies a black-and-white palette to the existing home page only; tool pages keep the standard light theme.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution check skipped: `.specify/memory/constitution.md` is still the unfilled template.

## Project Structure

### Documentation (this feature)

```text
specs/002-reverse-engineering-home/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
└── quickstart.md        # Phase 1 output (/speckit.plan command)
```

`contracts/` is not created: the feature exposes no external interfaces.

### Source Code (repository root)

```text
src/
├── index.njk            # Home page (black-and-white palette applied here)
├── tools/
│   ├── playlist-builder.njk
│   └── source-view.njk
├── assets/css/
│   ├── theme.css       # Shared theme + dark mode overrides
│   └── playlist-builder.css
tests/
├── unit/
└── e2e/
```

**Structure Decision**: The feature modifies the existing static site in place; no new source directories are introduced.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|------------------------------------|
| None | — | — |
