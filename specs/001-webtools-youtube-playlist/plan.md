# Implementation Plan: Webtools Catalog and YouTube Playlist Builder

**Branch**: `001-webtools-youtube-playlist` | **Date**: 2026-12-31 | **Spec**: [spec.md](./spec.md)

**Note**: This template is filled in by the `/speckit.plan` command; its definition describes the execution workflow.

## Summary

Build a static webtools portfolio published on GitHub Pages, with a data-driven catalog home page, one shared site/theme configuration, and a dedicated page for the first tool: a client-side YouTube Playlist Builder.

Technical approach:
- **Static site**: Eleventy 3.2.0 (Nunjucks templates, plain CSS, vanilla ES-module JavaScript), built from `src/` into `_site/` and deployed with GitHub Actions Pages. Central site identity/theme tokens live in `src/_data/site.json`; the catalog lives in `src/_data/tools.json`; every page uses `src/_includes/layouts/base.njk`.
- **Playlist form**: Client-side parser accepts an arbitrary list of YouTube links/IDs, validates and deduplicates entries while preserving order, and derives a single `https://www.youtube.com/watch_videos?video_ids=...&title=...` link (URL-encoded title, 2048-character guard, copy/open controls).
- **Embedded mode (clarified)**: A tool-managed Invidious browser. The page fetches the official public Invidious instances list from `api.invidious.io`, provides an Invidious host selector, searches/browses via the selected instance's `/api/v1/search` and `/api/v1/trending`, plays the selected video in an iframe at `{host}/embed/{videoId}`, and lets the tool add its tracked current video directly to the playlist. Every external dependency has loading/empty/error/fallback states, and the manual form always remains usable.
- **Verification**: Node built-in unit tests for pure modules, Playwright E2E with mocked external endpoints for catalog/form/embedded flows, and GitHub Actions build + deployment.

## Technical Context

**Language/Version**: JavaScript ES modules (Node.js >= 22; dev environment Node 26), HTML, CSS, Nunjucks templates; no TypeScript runtime/build step beyond Eleventy.

**Primary Dependencies**: `@11ty/eleventy` 3.2.0 (dev) and `@playwright/test` 1.66.1 (dev); no runtime third-party framework/CSS/library; browser platform APIs only. Package manager: npm with committed `package-lock.json`.

**Storage**: N/A — build-time JSON data (`src/_data/site.json`, `src/_data/tools.json`) and in-memory browser state only; no localStorage/sessionStorage/cookies/database.

**Testing**: `node --test` for pure modules (YouTube parsing, playlist URL derivation, Invidious instance/API normalization); Playwright Chromium E2E with `page.route` mocks for Invidious endpoints; Eleventy build output checks; both run in CI before deployment.

**Target Platform**: Static hosting on GitHub Pages (project base path `/webtools/` configurable via `BASE_PATH`); current desktop and mobile browsers with JavaScript enabled for the tool. External calls: `api.invidious.io` and user-selected public Invidious instances.

**Project Type**: Single-project static website + client-side browser tool (no backend/frontend split).

**Performance Goals**: Static catalog/navigation with no JS requirement; client-side playlist validation/link/update feedback within 1 second of interaction (SC-005/SC-006); embedded-mode search result and add-to-playlist updates within 1 second after actions, excluding third-party network latency.

**Constraints**: Pure static GitHub Pages, no backend/serverless/accounts/secrets; generated playlist URL <= 2048 characters; responsive 360–1920 px without horizontal scroll; keyboard operable and WCAG 2.1 AA contrast; no user data transmission/storage; third-party Invidious unavailability handled with explicit fallbacks; English UI.

**Scale/Scope**: Initial catalog of 1 tool (YouTube Playlist Builder); 2 static pages (home + tool); data-driven catalog ready for future tools; no persistence across reloads.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- `.specify/memory/constitution.md` is still the unratified Spec Kit template with placeholder principles, so there are no project-specific gates to violate.
- Baseline spec gates applied:
  - **Static-only & privacy**: PASS — Eleventy generates static files; all tool logic runs client-side; no server storage or secret dependencies.
  - **Minimal dependencies / simplicity**: PASS — one SSG dependency, one test runner, plain browser APIs; no framework or backend.
  - **Verification before delivery**: PASS — unit + E2E plan covers every acceptance scenario and fallback; CI gates deployment.
  - **Scope discipline**: PASS — one catalog home, one tool page, no extra features outside spec.
- **Post-Phase 1 re-check**: PASS — data model, contracts, and quickstart preserve the static/no-backend constraint, central theme/catalog model, and all clarified Invidious fallback behavior. No Complexity Tracking entries required.

## Project Structure

### Documentation (this feature)

```text
specs/001-webtools-youtube-playlist/
├── plan.md                  # This file (/speckit.plan command output)
├── research.md              # Phase 0 output
├── data-model.md            # Phase 1 output
├── quickstart.md            # Phase 1 output
├── contracts/
│   ├── ui-contract.md       # Page/control/state contract
│   └── external-services.md # Invidious list/API/embed + YouTube link contract
└── tasks.md                 # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
.
├── package.json                     # scripts: build, serve, test:unit, test:e2e, test
├── package-lock.json
├── eleventy.config.js               # input src, output _site, BASE_PATH pathPrefix, passthrough assets
├── playwright.config.js             # Chromium E2E against local Eleventy server
├── .gitignore                       # node_modules, _site, playwright-report, test-results
├── .github/
│   └── workflows/
│       └── pages.yml                # PR verify; main build/test/deploy to GitHub Pages
├── src/
│   ├── _data/
│   │   ├── site.json                # site name/description + central theme tokens
│   │   └── tools.json               # catalog entries: id, name, description, url
│   ├── _includes/
│   │   └── layouts/
│   │       └── base.njk             # shared shell, CSS variables from site.json, nav, footer
│   ├── index.njk                    # catalog home page rendering tools.json
│   ├── tools/
│   │   └── playlist-builder.njk     # dedicated tool page markup
│   └── assets/
│       ├── css/
│       │   ├── theme.css            # shared portfolio theme/layout/responsive styles
│       │   └── playlist-builder.css # tool/embedded-mode styles
│       └── js/
│           ├── playlist-builder.js  # DOM wiring, state transitions, events, fetch calls
│           └── lib/
│               ├── youtube.js       # split/parse/validate YouTube inputs, build playlist URL
│               ├── playlist-state.js# derive entries/duplicates/errors/playlist URL
│               └── invidious.js     # instances list parse/default, API/embed URL, result normalize
└── tests/
    ├── unit/
    │   ├── youtube.test.mjs
    │   ├── playlist-state.test.mjs
    │   └── invidious.test.mjs
    └── e2e/
        ├── catalog.spec.js
        ├── playlist-builder.spec.js
        └── invidious-browser.spec.js
```

**Structure Decision**: Single-project static site built by Eleventy from `src/` into `_site/`. Catalog and theme data are build-time JSON global data; browser logic is plain ES modules under `src/assets/js/` (copied to `_site/assets/js/`) so the same pure modules are directly unit-testable in Node and loadable unmodified in the browser. No backend, adapter, or multi-package split is needed.

## Complexity Tracking

No Constitution Check violations; no complexity justifications required.
