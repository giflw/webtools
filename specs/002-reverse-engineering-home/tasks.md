---
description: "Task list for Reverse Engineering and Home with Black-and-White Palette"
---

# Tasks: Reverse Engineering and Home with Black-and-White Palette

**Input**: Design documents from `/specs/002-reverse-engineering-home/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [quickstart.md](./quickstart.md)

**Tests**: Included per the validation and testing strategy in [plan.md](./plan.md) and [quickstart.md](./quickstart.md) (Node unit tests + Playwright E2E with mocked target responses).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/`, `tests/` at repository root
- **Web app**: `backend/src/`, `frontend/src/`
- **Mobile**: `api/src/`, `ios/` or `android/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Create the npm project manifest and install dependencies in `package.json` and `package-lock.json` (Eleventy 3.2.0, Playwright 1.66.1, Node >= 22; scripts `build`, `serve`, `test:unit`, `test:e2e`, `test`)
- [X] T002 [P] Add repository ignores for dependencies/build/test output in `.gitignore`
- [X] T003 [P] Configure Eleventy in `eleventy.config.js` (input `src`, output `_site`, Nunjucks, passthrough assets, `pathPrefix` from `BASE_PATH` defaulting to `/`)
- [X] T004 [P] Configure Playwright in `playwright.config.js` (Chromium, `tests/e2e` testDir, local Eleventy web server on port 9000, base URL `http://localhost:9000/`)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Central site configuration and shared page shell/theme required by every story

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T005 Create central site identity and theme data in `src/_data/site.json` per `data-model.md` `SiteConfig.theme.background`, `SiteConfig.theme.surface`, `SiteConfig.theme.text`, `SiteConfig.theme.muted`, `SiteConfig.theme.accent`, `SiteConfig.theme.accentText`, `SiteConfig.theme.border`, `SiteConfig.theme.fontFamily`
- [X] T006 [P] Create the shared base layout in `src/_includes/layouts/base.njk` with site title/description from `site.json`, CSS custom properties for theme tokens, header/nav/footer landmarks, skip-to-content link, and Eleventy `url` filter for all internal links/assets
- [X] T007 [P] Create the shared responsive portfolio stylesheet in `src/assets/css/theme.css` using the theme custom properties, accessible contrast/focus styles, catalog card layout, and no-horizontal-scroll behavior from 360 px to 1920 px

**Checkpoint**: Shared site config, layout, and theme are ready for catalog and tool pages.

---

## Phase 3: User Story 1 - Inspect a webpage's source (Priority: P1) 🎯 MVP

**Goal**: A visitor opens the source view tool page (registered in the catalog like other tools), enters a target URL, and sees the page's raw HTML plus a list of the external CSS/JS resources extracted from that HTML, without executing any script and without rendering the target page.

**Independent Test**: With a target URL whose HTML is mocked, assert the visible content matches the raw HTML and that no script ran.

### Tests for User Story 1

> Write these tests first and confirm they fail before implementing the story.

- [X] T008 [P] [US1] Write Node unit tests in `tests/unit/source-view.test.mjs` covering target URL validation (empty/whitespace-only, unsupported scheme), extraction of external CSS resources into `PageSource.cssResources` and external JS resources into `PageSource.jsResources` from HTML, inline style/script block exclusion, and handling of unreachable or non-HTML responses producing an error with no `PageSource`
- [X] T009 [P] [US1] Write Playwright E2E tests in `tests/e2e/source-view.spec.js` covering catalog registration of the source view tool, navigation to `/tools/source-view/`, form validation messages for empty/unsupported-scheme URLs, raw HTML display with mocked fetch, external resource list, and error states for unreachable/non-HTML targets

### Implementation for User Story 1

- [X] T010 [US1] Create the source-view tool entry in `src/_data/tools.json` and the dedicated tool page shell `src/tools/source-view.njk` at `/tools/source-view/` using the base layout with heading, description, target URL input, request button, status/error regions, raw HTML display area, and extracted resources list (depends on T005, T006)
- [X] T011 [US1] Implement the source-view client logic in `src/assets/js/lib/source-view.js` per `data-model.md`: validate the target URL against `SourceViewTarget.url` (non-empty after trimming; unsupported schemes rejected), fetch the response with a timeout, display the raw HTML as `PageSource.html`, extract external CSS resources into `PageSource.cssResources` and external JS resources into `PageSource.jsResources` (inline style/script blocks are not extracted), and show a clear error with no `PageSource` when the target URL is unreachable or returns a non-HTML response (depends on T010)
- [X] T012 [US1] Render source view results in `src/tools/source-view.njk` using safe DOM text APIs (textContent) for the raw HTML, resource URLs, and status messages, never innerHTML (depends on T011)

**Checkpoint**: User Story 1 is independently testable: source view tool page, raw HTML display, external resource extraction, and validation/error states.

---

## Phase 4: User Story 2 - Apply a black-and-white palette to the home page (Priority: P2)

**Goal**: The home page is rendered with a black-and-white inspired palette (monochrome: black text on white background, shades/grays for surfaces and borders); tool pages keep the standard light theme.

**Independent Test**: Emulate the palette expectations on the home page and assert the computed colors.

### Tests for User Story 2

> Write these tests first and confirm they fail before implementing the story.

- [X] T013 [P] [US2] Write a Playwright E2E (extend `tests/e2e/catalog.spec.js`) asserting the home page renders using only black, white, and gray tones, and that a tool page keeps the standard light theme

### Implementation for User Story 2

- [X] T014 [US2] Define the HomePalette token set per `data-model.md` `HomePalette.background`, `HomePalette.surface`, `HomePalette.text`, `HomePalette.muted`, `HomePalette.border` (black/white/gray tones only) and apply it to the home page `src/index.njk`, keeping tool pages on the standard light theme

**Checkpoint**: User Story 2 is independently testable: home page uses only black/white/gray tones; tool pages unchanged.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Documentation, accessibility/security hardening, and end-to-end validation across all stories

- [X] T015 Update `README.md` documenting the new source view tool and the black-and-white home page palette
- [X] T016 Perform accessibility and responsive polish across the base layout, theme CSS, source view page, and home page: verify labels, live regions, focus management, WCAG 2.1 AA contrast, and no horizontal scroll at 360 px and 1920 px
- [X] T017 Perform security and privacy audit across the new source-view logic and templates: confirm user-provided text uses safe DOM text APIs, no script execution, no storage/analytics/secret usage
- [X] T018 Run full quickstart validation from `specs/002-reverse-engineering-home/quickstart.md`: execute `npm test`, `BASE_PATH=/webtools/ npm run build`, inspect `_site/index.html` and `_site/tools/source-view/index.html` for links/assets, and fix any regressions found

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately.
- **Foundational (Phase 2)**: Depends on Setup (`package.json`, `eleventy.config.js`, `playwright.config.js`). T005 must complete before T006/T007; T006 and T007 are parallel. Blocks all user stories.
- **User Story 1 (Phase 3)**: Depends on Foundational.
- **User Story 2 (Phase 4)**: Depends on Foundational.
- **Polish (Phase 5)**: Depends on all desired user stories being complete.

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 2 — no dependencies on US2.
- **US2 (P2)**: Can start after Phase 2.

### Within Each User Story

- Test tasks are written before implementation tasks and must fail first.
- Within US1: T008, T009 (tests) before T010–T012; T010 depends on T005, T006; T011 depends on T010; T012 depends on T011.
- Within US2: T013 (test) before T014; T014 depends on the home page from the Foundational phase.

---

## Parallel Opportunities

- Phase 1: T002, T003, T004 can run in parallel after T001 (different files).
- Phase 2: T006 and T007 can run in parallel after T005.
- US1: T008 and T009 can run in parallel (different test files).
- Polish: T015, T016, T017, T018 can run in parallel (different files).

---

## Parallel Example: User Story 1

```text
# After Phase 2, launch test authoring together:
Task: "Write Node unit tests in tests/unit/source-view.test.mjs"
Task: "Write Playwright E2E tests in tests/e2e/source-view.spec.js"

# After tests exist and fail, launch independent implementation files together:
Task: "Create the source-view tool entry in src/_data/tools.json and the tool page shell in src/tools/source-view.njk"
Task: "Implement the source-view client logic in src/assets/js/lib/source-view.js"
```

## Parallel Example: User Story 2

```text
# After Phase 2, launch the US2 test authoring together (single test task):
Task: "Write a Playwright E2E (extend tests/e2e/catalog.spec.js) asserting the home page renders using only black, white, and gray tones, and that a tool page keeps the standard light theme"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup.
2. Complete Phase 2: Foundational site/theme data, base layout, shared styles.
3. Complete Phase 3: US1 source view tool page with raw HTML display and external resource extraction.
4. **STOP and VALIDATE**: run T008/T009 tests and manually confirm the source view tool page, raw HTML display, extracted resource list, and validation/error states; build the static output.
5. Deploy/demo the source view tool if ready.

### Incremental Delivery

1. Complete Setup + Foundational → shared static site foundation ready.
2. Deliver US1 → source view tool tested independently (MVP!).
3. Deliver US2 → home page black-and-white palette tested independently; deploy/demo.
4. Complete Polish → docs, accessibility/security audits, full quickstart verification.
5. Each story adds value without breaking the other; tool pages keep the standard light theme.

### Parallel Team Strategy

1. Complete Setup + Foundational together.
2. Once Foundational is done, assign:
   - Developer A: US1 (source view tool page, logic, tests).
   - Developer B: US2 (home palette test and token application).
3. Rejoin for Polish and quickstart verification.

---

## Notes

- `[P]` tasks touch different files and have no incomplete-task dependency.
- `[US1]`, `[US2]` labels trace task to the spec; setup/foundational/polish tasks have no story label.
- All constrained fields from `data-model.md` are cited in implementing tasks: `SourceViewTarget.url`, `PageSource.html`, `PageSource.cssResources`, `PageSource.jsResources` in T011; `HomePalette.background`, `HomePalette.surface`, `HomePalette.text`, `HomePalette.muted`, `HomePalette.border` in T014.
- Keep user titles/entries in memory only; no storage, analytics, backend, or secrets.
- Verify each story's tests fail before implementation and pass at its checkpoint.
- Commit after each task or logical group; do not begin US2 until the shared base layout/theme exists.

---
