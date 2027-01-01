# Implementation Plan: Share Button with Copy, WhatsApp, Telegram, and Email

**Branch**: `010-share-button` | **Date**: 2027-01-01 | **Spec**: [spec.md](./spec.md)

**Note**: This template is filled in by the `/speckit.plan` command; its definition describes the execution workflow.

## Summary

Add a Share disclosure button next to the generated link/message in the YouTube Playlist
Builder offering Copy, WhatsApp, Telegram, and Email for a video-title-based message, change
the message builder to use video titles instead of search terms, and remove the standalone
Invidious search term input.

## Technical Context

**Language/Version**: JavaScript (ES modules), no build step for app code; Eleventy 3.2.0 +
Nunjucks for templates (existing project stack)

**Primary Dependencies**: Eleventy 3.2.0, Playwright 1.66.1 (dev), Node >= 22 (tooling)

**Storage**: N/A (in-memory only; session-only state)

**Testing**: Node test runner for unit tests (`node --test`), Playwright Chromium for E2E tests

**Target Platform**: Web browser (Chromium), static hosting on GitHub Pages

**Project Type**: Static website / web tool (browser-only, client-side)

**Performance Goals**: Share menu opens and Copy completes within 1 second (SC-001)

**Constraints**: Static hosting on GitHub Pages; no backend; client-side only; GitHub Pages
base path `/webtools/`; constitution v1.0.0; translations in `en`, `pt`, `es`

**Scale/Scope**: Playlist Builder markup, message derivation, share module, translation JSON
updates, and E2E test updates; no other tools or pages affected.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. Static-First, Zero Backend**: PASS — sharing opens visitor-selected targets or copies
  locally; no backend, storage, analytics, or secrets.
- **II. Central Configuration and Catalog Extensibility**: PASS — catalog and shared theme
  unchanged.
- **III. Accessibility, Responsive Layout, and Theme Consistency**: PASS — accessible
  disclosure pattern with Escape, ARIA live status, keyboard operation, labels in `en`/`pt`/`es`,
  WCAG 2.1 AA contrast, no horizontal scroll.
- **IV. Test-First Verification**: PASS — E2E and unit tests updated first; `npm test` must
  pass before merge.
- **V. Privacy and Safe Rendering**: PASS — `textContent`/safe attributes; encoded share URLs
  with `noopener noreferrer`; no user data sent to project-owned servers.

## Project Structure

### Documentation (this feature)

```text
specs/010-share-button/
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
│   └── playlist-builder.njk        # Share button/menu; remove Invidious search form
├── assets/js/
│   ├── lib/share.js                # Pure message + share URL builders
│   ├── lib/message.js              # Unchanged createMessage (titles joined with \n, blank line, link)
│   └── playlist-builder.js         # Video-title map, message derivation, share wiring; remove search-form listeners
└── assets/i18n/
    ├── playlist-builder.{en,pt,es}.json  # Share labels/status; remove search-form strings
    └── site.{en,pt,es}.json              # Unchanged

tests/
├── unit/share.test.mjs              # Message derivation and share URL encoding
└── e2e/
    ├── playlist-builder.spec.js     # Updated message + share assertions
    └── invidious-browser.spec.js    # Updated to drive searches from playlist entries
```

**Structure Decision**: Modify the existing Playlist Builder files and its per-tool translation
JSON in place; no new tool pages or runtime dependencies.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| None | — | — |
