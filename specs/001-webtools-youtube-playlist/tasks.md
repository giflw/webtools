---
description: "Task list for Webtools Catalog and YouTube Playlist Builder"
---

# Tasks: Webtools Catalog and YouTube Playlist Builder

**Input**: Design documents from `/specs/001-webtools-youtube-playlist/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: Included per the validation and testing strategy in [plan.md](./plan.md) and [quickstart.md](./quickstart.md) (Node unit tests + Playwright E2E with mocked external endpoints).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- Single project at repository root: source in `src/`, tests in `tests/`, specs in `specs/001-webtools-youtube-playlist/`.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and shared tooling

- [X] T001 Create the npm project manifest and install dependencies in `package.json` and `package-lock.json` (Eleventy 3.2.0, Playwright 1.66.1, Node >= 22; scripts `build`, `serve`, `test:unit`, `test:e2e`, `test`)
- [X] T002 [P] Add repository ignores for dependencies/build/test output in `.gitignore`
- [X] T003 [P] Configure Eleventy in `eleventy.config.js` (input `src`, output `_site`, Nunjucks, passthrough assets, `pathPrefix` from `BASE_PATH` defaulting to `/`)
- [X] T004 [P] Configure Playwright in `playwright.config.js` (Chromium, `tests/e2e` testDir, local Eleventy web server on port 9000, base URL `http://localhost:9000/`)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Central site configuration and shared page shell/theme required by every story

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T005 Create central site identity and theme data in `src/_data/site.json` per `data-model.md` fields `SiteConfig.name`, `SiteConfig.description`, `SiteConfig.theme.background`, `SiteConfig.theme.surface`, `SiteConfig.theme.text`, `SiteConfig.theme.muted`, `SiteConfig.theme.accent`, `SiteConfig.theme.accentText`, `SiteConfig.theme.border`, `SiteConfig.theme.fontFamily`
- [X] T006 [P] Create the shared base layout in `src/_includes/layouts/base.njk` with site title/description from `site.json`, CSS custom properties for theme tokens, header/nav/footer landmarks, skip-to-content link, and Eleventy `url` filter for all internal links/assets
- [X] T007 [P] Create the shared responsive portfolio stylesheet in `src/assets/css/theme.css` using the theme custom properties, accessible contrast/focus styles, catalog card layout, and no-horizontal-scroll behavior from 360 px to 1920 px per `data-model.md` `SiteConfig.theme.text`, `SiteConfig.theme.muted`, `SiteConfig.theme.accent`, `SiteConfig.theme.accentText`

**Checkpoint**: Shared site config, layout, and theme are ready for catalog and tool pages.

---

## Phase 3: User Story 1 - Browse the webtools catalog (Priority: P1) 🎯 MVP

**Goal**: Publish a static portfolio home page listing every tool with name/description and a shared-theme dedicated tool page.

**Independent Test**: Open the home page, see the YouTube Playlist Builder card with name/description/link, select it, and verify its dedicated page uses the same header/theme/navigation.

### Tests for User Story 1

> Write these tests first and confirm they fail before implementing the story pages.

- [X] T008 [P] [US1] Write Playwright catalog E2E tests in `tests/e2e/catalog.spec.js` covering catalog item name/description/link, navigation to `/tools/playlist-builder/`, shared header/theme presence, semantic landmarks/keyboard navigation, and no horizontal scroll at 360 px and 1920 px

### Implementation for User Story 1

- [X] T009 [P] [US1] Create the catalog data file `src/_data/tools.json` with the initial YouTube Playlist Builder entry, conforming to `data-model.md` `Tool.id`, `Tool.name`, `Tool.description`, `Tool.url`, and `Tool.status`
- [X] T010 [US1] Create the catalog home page `src/index.njk` using the base layout to render one card per `tools.json` entry with linked name and visible description, plus an empty-catalog message (depends on T009)
- [X] T011 [P] [US1] Create the dedicated tool page shell `src/tools/playlist-builder.njk` at `/tools/playlist-builder/` using the base layout with heading and description; form and embedded sections are added in later stories

**Checkpoint**: User Story 1 is independently testable: catalog, navigation, dedicated page, shared theme.

---

## Phase 4: User Story 2 - Generate a YouTube playlist link from a form (Priority: P1)

**Goal**: Accept a title and arbitrary YouTube link/ID list, validate/deduplicate in order, and derive one shareable YouTube playlist link with copy/open controls.

**Independent Test**: On `/tools/playlist-builder/`, enter a title and mixed valid/invalid/duplicate entries, confirm valid videos appear once in order in the generated `watch_videos` link with encoded title, and confirm blocking/error states produce no link.

### Tests for User Story 2

> Write these tests first and confirm they fail before implementing the story logic/UI.

- [X] T012 [P] [US2] Write Node unit tests for YouTube parsing and playlist URL construction in `tests/unit/youtube.test.mjs` covering all supported link forms/bare IDs, newline/comma splitting, invalid/playlist-only URL reasons, dedupe/order, title encoding, and 2048-character length guard
- [X] T013 [P] [US2] Write Node unit tests for playlist state derivation in `tests/unit/playlist-state.test.mjs` covering `PlaylistDraft` fields, validation errors, invalid/duplicate lists, link updates on input changes, and generated-link availability rules
- [X] T014 [P] [US2] Write Playwright manual-form E2E tests in `tests/e2e/playlist-builder.spec.js` covering labels/help text, valid/invalid/duplicate entries, live playlist link, copy/open controls, empty-title/no-valid-video/length-overflow blocking, keyboard operation, and live status announcements

### Implementation for User Story 2

- [X] T015 [US2] Implement pure YouTube input parsing, validation, deduplication, and playlist URL building in `src/assets/js/lib/youtube.js` per `contracts/external-services.md` and `data-model.md` `VideoEntry.raw`, `VideoEntry.videoId`, `VideoEntry.status`, `VideoEntry.reason`, `VideoEntry.source`, `PlaylistDraft.playlistUrl`
- [X] T016 [US2] Implement playlist state derivation in `src/assets/js/lib/playlist-state.js` conforming to `data-model.md` `PlaylistDraft.title`, `PlaylistDraft.entriesText`, `PlaylistDraft.entries`, `PlaylistDraft.validVideoIds`, `PlaylistDraft.invalidEntries`, `PlaylistDraft.duplicateEntries`, `PlaylistDraft.playlistUrl`, `PlaylistDraft.validationErrors`, `PlaylistDraft.hasAttemptedGenerate` and the validation rules in `data-model.md`
- [X] T017 [US2] Add the manual playlist form, result link, copy/open controls, error summary, help text, and ARIA live regions to `src/tools/playlist-builder.njk` per `contracts/ui-contract.md` (depends on T011)
- [X] T018 [P] [US2] Create `src/assets/css/playlist-builder.css` with responsive accessible styles for the manual form, result panel, buttons, validation summary, and status regions (depends on T017 markup)
- [X] T019 [US2] Implement manual-form DOM wiring in `src/assets/js/playlist-builder.js` using `youtube.js`/`playlist-state.js`: derive/render state, submit validation/focus handling, copy-to-clipboard with fallback announcement, open-on-YouTube new-tab link, invalid/duplicate summaries, and input-driven link updates (depends on T015, T016, T017)

**Checkpoint**: User Stories 1 and 2 work independently: catalog plus complete manual playlist builder.

---

## Phase 5: User Story 3 - Browse videos via embedded Invidious and add the current video (Priority: P2)

**Goal**: Provide a tool-managed Invidious embedded browser with official public-instance host selection, search/trending results, embedded player, tracked current video, add-to-playlist, and complete fallback states.

**Independent Test**: Open embedded mode, load official instances (mocked in tests), switch host, search or browse trending, select a video, confirm iframe loads `{host}/embed/{id}`, add current video and see playlist link update; verify duplicate/no-video/error/fallback/host-switch/close-reopen behavior.

### Tests for User Story 3

> Write these tests first and confirm they fail before implementing the embedded mode.

- [X] T020 [P] [US3] Write Node unit tests in `tests/unit/invidious.test.mjs` for official instances-list parsing/filtering/dedupe/unknown flags/default-host selection, search/trending/embed/YouTube URL builders, result filtering/normalization, and timeout/error classification
- [X] T021 [P] [US3] Write Playwright embedded-mode E2E tests in `tests/e2e/invidious-browser.spec.js` with mocked `api.invidious.io` and instance routes covering list loading/retry/error, host selector options/default/switch, search/trending loading/ready/empty/error/retry, result selection/player iframe src/current-video label, add-to-playlist/duplicate/no-video, host-switch preservation/stale clearing, close/reopen preservation, and player fallback/open-YouTube link

### Implementation for User Story 3

- [X] T022 [P] [US3] Implement Invidious helper module in `src/assets/js/lib/invidious.js` per `contracts/external-services.md` and `data-model.md` fields `InvidiousInstance.host`, `InvidiousInstance.uri`, `InvidiousInstance.apiSupported`, `InvidiousInstance.corsSupported`, `InvidiousInstance.down`, `SearchResult.videoId`, `SearchResult.title`, `SearchResult.author`, `SearchResult.thumbnail`, `CurrentVideo.videoId`, `CurrentVideo.title`, `CurrentVideo.author`, `CurrentVideo.thumbnail` (fetch with timeout/abort, HTTPS host validation, safe URL builders, result normalization)
- [X] T023 [P] [US3] Add embedded Invidious mode markup to `src/tools/playlist-builder.njk` per `contracts/ui-contract.md`: toggle, host selector, instance loading/error/retry status, search input/submit, browse-trending button, results list/status/retry, player iframe/placeholder, current-video label, add-current-video button, YouTube fallback link, and live status regions
- [X] T024 [P] [US3] Extend `src/assets/css/playlist-builder.css` with responsive accessible styles for embedded mode panel, host selector, search/browse controls, results list, player fallback, and status messages
- [X] T025 [US3] Extend `src/assets/js/playlist-builder.js` with embedded mode state and instance-list lifecycle per `data-model.md` `EmbeddedInvidiousView.open`, `EmbeddedInvidiousView.instancesStatus`, `EmbeddedInvidiousView.instancesError`, `EmbeddedInvidiousView.instances`, `EmbeddedInvidiousView.selectedHost`: open/close without losing playlist state, lazy official-list fetch/retry, default host, selector population/status labels, host switch cancelling requests and clearing results/current video/player while preserving playlist (depends on T022, T023)
- [X] T026 [US3] Add embedded search/trending request and result-rendering logic to `src/assets/js/playlist-builder.js` per `data-model.md` `EmbeddedInvidiousView.searchQuery`, `EmbeddedInvidiousView.browseMode`, `EmbeddedInvidiousView.resultsStatus`, `EmbeddedInvidiousView.resultsError`, `EmbeddedInvidiousView.results`: loading/empty/error/retry states, stale-response protection, safe text rendering via DOM APIs, and result selection wiring
- [X] T027 [US3] Add player and add-current-video behavior to `src/assets/js/playlist-builder.js` per `data-model.md` `EmbeddedInvidiousView.currentVideo`, `EmbeddedInvidiousView.playerStatus`, `CurrentVideo.videoId`, `CurrentVideo.title`, `CurrentVideo.author`, `CurrentVideo.thumbnail`: set iframe `src` to validated `{host}/embed/{videoId}`, update current-video/fallback labels, show player fallback guidance, append `https://www.youtube.com/watch?v=<id>` to entries, refuse no-video/duplicates with messages, recompute playlist link immediately, and preserve state on close/reopen

**Checkpoint**: All three user stories are independently functional; embedded mode never breaks the manual form.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Deployment automation, documentation, accessibility/security hardening, and end-to-end validation across all stories

- [X] T028 [P] Add GitHub Actions verification and GitHub Pages deployment workflow in `.github/workflows/pages.yml` (Node setup, `npm ci`, Playwright install, `npm test`, build with `BASE_PATH=/webtools/`, artifact upload and deploy on `main` with Pages permissions, PR verify-only)
- [X] T029 [P] Add `README.md` documenting local setup/run/test/build, `BASE_PATH`/GitHub Pages deployment, how to add a new tool page and catalog entry, and the Invidious/YouTube external dependency fallback behavior
- [X] T030 [P] Perform accessibility and responsive polish across `src/_includes/layouts/base.njk`, `src/assets/css/theme.css`, `src/assets/css/playlist-builder.css`, `src/tools/playlist-builder.njk`, `src/assets/js/playlist-builder.js`, and corresponding E2E tests: verify labels/descriptions, ARIA live regions, focus management, keyboard reachability, WCAG 2.1 AA contrast, reduced-motion handling, and no horizontal scroll at 360 px and 1920 px
- [X] T031 Perform security and privacy audit across `src/assets/js/lib/youtube.js`, `src/assets/js/lib/invidious.js`, `src/assets/js/playlist-builder.js`, and `tests/unit/invidious.test.mjs`: confirm all remote/user text uses safe DOM text APIs, hosts come only from the HTTPS official list, video IDs are validated before iframe URLs, external links use `rel="noopener noreferrer"`, no storage/analytics/secret usage exists, and no cross-origin iframe URL reading is attempted
- [X] T032 Run full quickstart validation from `specs/001-webtools-youtube-playlist/quickstart.md`: execute `npm test`, `BASE_PATH=/webtools/ npm run build`, inspect `_site/index.html` and `_site/tools/playlist-builder/index.html` for links/assets, verify build/test workflow output expectations, and fix any regressions found

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately; T001 creates the manifest used by all later tasks.
- **Foundational (Phase 2)**: Depends on Setup (`package.json`, `eleventy.config.js`, `playwright.config.js`). T005 must complete before T006/T007; T006 and T007 are parallel. Blocks all user stories.
- **User Story 1 (Phase 3)**: Depends on Foundational. No dependency on US2/US3.
- **User Story 2 (Phase 4)**: Depends on Foundational and on the US1 tool page shell (`src/tools/playlist-builder.njk` from T011); its playlist logic does not depend on embedded mode.
- **User Story 3 (Phase 5)**: Depends on Foundational and on US1 tool page shell; integrates with the playlist state/entries created in US2 (T016/T019/T017).
- **Polish (Phase 6)**: Depends on all desired user stories being complete.

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 2 — no dependencies on US2/US3.
- **US2 (P1)**: Can start after Phase 2 and US1 page shell; manual functionality remains complete without US3.
- **US3 (P2)**: Can start after Phase 2 and US1 page shell; add-current-video depends on US2's playlist state/link derivation.

### Within Each User Story

- Test tasks are written before implementation tasks and must fail first.
- Within US1: T008 (tests) before T009–T011; T010 depends on T009.
- Within US2: T012–T014 (tests) before T015–T019; T016 depends on T015; T017 depends on T011; T018 depends on T017 markup; T019 depends on T015–T017.
- Within US3: T020–T021 (tests) before T022–T027; T022–T024 can be parallel; T025 depends on T022/T023; T026 and T027 depend on T025 and edit the same JS file sequentially.
- Story complete before moving to the next priority; stop at each checkpoint for independent validation.

### Parallel Opportunities

- Phase 1: T002, T003, T004 can run in parallel after T001 (different files).
- Phase 2: T006 and T007 can run in parallel after T005.
- US1: T009 and T011 can run in parallel after Phase 2; T008 test file can be written alongside setup once Playwright config exists.
- US2: T012, T013, T014 are parallel test files; T018 can run alongside JS implementation once T017 markup is defined.
- US3: T020, T021 are parallel test files; T022, T023, T024 can run in parallel (different files) before JS wiring T025–T027.
- Polish: T028, T029, T030 can run on distinct files; T031 and T032 follow after.

---

## Parallel Example: User Story 3

```text
# After Phase 2 and US1 page shell are complete, launch test authoring together:
Task: "Write Node unit tests in tests/unit/invidious.test.mjs"
Task: "Write Playwright embedded-mode E2E tests in tests/e2e/invidious-browser.spec.js"

# After tests exist and fail, launch independent implementation files together:
Task: "Implement src/assets/js/lib/invidious.js"
Task: "Add embedded-mode markup to src/tools/playlist-builder.njk"
Task: "Extend src/assets/css/playlist-builder.css"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup.
2. Complete Phase 2: Foundational site/theme data, base layout, shared styles.
3. Complete Phase 3: US1 catalog + dedicated tool page shell.
4. **STOP and VALIDATE**: run T008 tests and manually confirm the catalog, navigation, and shared theme; build the static output.
5. Deploy/demo the catalog shell if ready.

### Incremental Delivery

1. Complete Setup + Foundational → shared static site foundation ready.
2. Deliver US1 → catalog/portfolio site tested independently (MVP shell).
3. Deliver US2 → full manual YouTube playlist builder, tested independently; deploy/demo.
4. Deliver US3 → embedded Invidious browser with host selector/add-current-video and all fallbacks; deploy/demo.
5. Complete Polish → CI/Pages deployment, docs, accessibility/security audits, full quickstart verification.
6. Each story adds value without breaking previous stories; manual form always remains usable when Invidious is unavailable.

### Parallel Team Strategy

1. Complete Setup + Foundational together.
2. Once Foundational is done, assign:
   - Developer A: US1 (catalog/theme/tool shell).
   - After US1 page shell exists, Developer B can start US2 (manual playlist form) and Developer C can prepare US3 tests/helper modules.
3. Rejoin for US3 integration into `playlist-builder.js`, then run Polish and quickstart verification.

---

## Notes

- `[P]` tasks touch different files and have no incomplete-task dependency.
- `[US1]`, `[US2]`, `[US3]` labels trace each story task to the spec; setup/foundational/polish tasks have no story label.
- All constrained fields from `data-model.md` are cited in implementing tasks: SiteConfig/theme in T005/T007; Tool in T009; VideoEntry and PlaylistDraft.playlistUrl in T015; PlaylistDraft in T016; InvidiousInstance/SearchResult/CurrentVideo in T022 (CurrentVideo also T027); EmbeddedInvidiousView in T025–T027.
- Keep user titles/entries in memory only; no storage, analytics, backend, or secrets.
- Verify each story's tests fail before implementation and pass at its checkpoint.
- Commit after each task or logical group; do not begin US2/US3 until the shared base layout/theme and tool page shell exist.

---

## Phase 7: Convergence

- [X] T033 Reconcile the 10-second Invidious request timeout with SC-009's 5-second explanation requirement so hanging instance-list, search, and trending requests surface clear fallback guidance with retry/alternate-host/open-YouTube actions within 5 seconds (shorten the timeout or add early fallback messaging, updating affected contracts and tests as needed) per SC-009 (contradicts)
- [X] T034 Extend `tests/e2e/invidious-browser.spec.js` with Playwright coverage for trending loading/empty/error/retry states, empty official instance-list error/retry, in-flight request cancellation on host switch, and player timeout/error fallback status required by T021, fixing any surfaced behavior gaps per T021 (partial)
- [X] T035 Add ARIA live-region semantics for invalid and duplicate entry summaries and programmatically associate playlist validation/status messages with the relevant title and entries fields (for example `aria-describedby`/`aria-invalid`) in `src/tools/playlist-builder.njk` and `src/assets/js/playlist-builder.js`, with E2E assertions per FR-027 (partial)
- [X] T036 Update `normalizeSearchResults` in `src/assets/js/lib/invidious.js` to accept equivalent video results with a valid 11-character `videoId` even when `type` is absent or not literally `"video"`, while still filtering non-video items, and add unit tests per FR-017 (partial)
- [X] T037 Revise player status handling in `src/assets/js/playlist-builder.js` so iframe `load` does not claim playback success for cross-origin or blocked frames, keeping neutral fallback guidance and timeout/error warnings with E2E coverage per FR-023 (partial)
- [X] T038 Fix `fetchJson` in `src/assets/js/lib/invidious.js` so aborts and timeouts occurring during response JSON parsing are classified as `aborted`/`timeout` rather than `invalid-json`, and add unit tests per T020 (partial)
- [X] T039 Add a message built by `createMessage(parseSearchTerms(searchInput), playlist link)` (search terms on separate lines, then the playlist link after a blank line) and a **Copy message** button with clipboard and fallback support, shown on the tool page, with unit tests for `createMessage` and E2E coverage for the message and copy action per FR-028

## Phase 8: Convergence

- [X] T040 Add the dark theme support task per SC-012 (missing)
- [X] T041 Clarify the Message entity field descriptions per data-model Message (partial)
- [X] T042 Document the dark theme token constraints per SiteConfig.theme (partial)
- [X] T043 Verify and complete the T034 sub-item coverage per T034 (partial)
- [X] T044 Verify and complete the T035 sub-item coverage per T035 (partial)
- [X] T045 Verify and complete the T036 sub-item coverage per T036 (partial)
- [X] T046 Verify and complete the T037 sub-item coverage per T037 (partial)
- [X] T047 Verify and complete the T038 sub-item coverage per T038 (partial)
