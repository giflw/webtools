---
description: "Task list for Live Playlist Generation and Automatic Invidious Discovery"
---

# Tasks: Live Playlist Generation and Automatic Invidious Discovery

**Input**: Design documents from `/specs/005-live-playlist-invidious/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [quickstart.md](./quickstart.md)

**Tests**: Included per the validation and testing strategy in [plan.md](./plan.md) and [quickstart.md](./quickstart.md) (Node unit tests + Playwright E2E + Eleventy build).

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

**Purpose**: Verify existing shared tooling and configuration

- [X] T001 Verify npm manifest/dependencies in `package.json` and `package-lock.json`, Eleventy config in `eleventy.config.js`, Playwright config in `playwright.config.js`, and ignores in `.gitignore` per `plan.md` (no changes required)
- [X] T002 [P] Verify shared base layout in `src/_includes/layouts/base.njk`, shared theme in `src/assets/css/theme.css`, and catalog in `src/_data/tools.json` are intact (no changes required)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish a green baseline before changing the tool

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T003 Run `npm test` and confirm the existing unit, E2E, and build suite passes as the pre-change baseline

**Checkpoint**: Green baseline confirmed; user story implementation can begin.

---

## Phase 3: User Story 1 - Live playlist link inside the build block (Priority: P1) 🎯 MVP

**Goal**: Playlist link, copy/open controls, and message generated live inside "Build your playlist" with no generate button, no separate "Generated playlist" block, and no iframe preview; "Discover with Invidious" occupies the former block position.

**Independent Test**: Open the tool page, enter a title and two valid YouTube entries, and verify the playlist link updates live without clicking any button; confirm the link/message are inside "Build your playlist" and "Discover with Invidious" is the second block.

### Tests for User Story 1

> Update tests first and confirm they fail before changing the implementation.

- [X] T004 [P] [US1] Update `tests/e2e/playlist-builder.spec.js` to expect live `Playlist draft.playlistUrl` generation with no generate button, no "Generated playlist" block, no iframe preview, and the link/copy/open controls and message inside "Build your playlist", with live `Playlist draft.validationErrors`

### Implementation for User Story 1

- [X] T005 [US1] Restructure `src/tools/playlist-builder.njk` per FR-002–FR-004: move generated link input, copy/open controls, and message + copy-message control into the "Build your playlist" panel; remove the generate button, the "Generated playlist" panel, and iframe preview controls; place "Discover with Invidious" in the second block position (citing `data-model.md` `Playlist draft.playlistUrl`, `Playlist draft.invalidEntries`, `Invidious discovery view.open`)
- [X] T006 [US1] Update `src/assets/js/playlist-builder.js` to derive and render `data-model.md` `Playlist draft.title`, `Playlist draft.entriesText`, `Playlist draft.validVideoIds`, `Playlist draft.invalidEntries`, `Playlist draft.duplicateEntries`, `Playlist draft.playlistUrl`, `Playlist draft.validationErrors` live on every title/entries input event; remove generate-button and iframe-preview wiring and build the message from the same derived search terms
- [X] T007 [P] [US1] Update `src/assets/css/playlist-builder.css` for the consolidated "Build your playlist" panel and relocated "Discover with Invidious" block, removing iframe-preview styles while preserving responsive and accessible styling (depends on T005 markup)

**Checkpoint**: US1 independently testable: live link/message in the build block and discovery block in second position.

---

## Phase 4: User Story 2 - Automatic Invidious loading and per-term unrecognized searches (Priority: P1)

**Goal**: Invidious loads automatically on page open with no "Browse YouTube" button, and each unrecognized line in the playlist input is searched as its own term with manual result selection.

**Independent Test**: Enter unrecognized text lines in the playlist input and verify that Invidious loads automatically and each line is searched as a separate term, with results shown for manual addition.

### Tests for User Story 2

> Write/update these tests before the automatic-loading and term-sync implementation.

- [X] T008 [P] [US2] Update `tests/e2e/invidious-browser.spec.js` for `data-model.md` `Invidious discovery view.open`, `Invidious discovery view.instances`, `Invidious discovery view.selectedHost`, `Invidious discovery view.searchTabs`, `Invidious search term.query`, `Invidious search term.resultsStatus`: automatic instance loading on page open with no toggle button, one search tab per unrecognized line, manual result selection/addition with no auto-add, host switching, and loading/empty/error/retry fallbacks

### Implementation for User Story 2

- [X] T009 [US2] Remove the "Browse YouTube (Invidious)" toggle from `src/tools/playlist-builder.njk` and `src/assets/js/playlist-builder.js` and make `data-model.md` `Invidious discovery view.open` always true, automatically loading `Invidious discovery view.instances` and selecting `Invidious discovery view.selectedHost` on page init with existing retry/fallback behavior (depends on T005, T006)
- [X] T010 [US2] Implement debounced per-term search synchronization in `src/assets/js/playlist-builder.js` from `data-model.md` `Playlist draft.invalidEntries` to `Invidious search term.query`, `Invidious search term.results`, `Invidious search term.resultsStatus`, `Invidious search term.resultsError`, `Invidious discovery view.searchTabs`, and `Invidious discovery view.currentVideo`: one line = one term, abort stale requests, show results per term for manual selection/addition only, never auto-add, and keep the message in sync (depends on T009)

**Checkpoint**: Both user stories independently functional; discovery loads automatically and unrecognized lines drive separate searches.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Documentation, accessibility/security checks, and full validation

- [X] T011 Update `README.md` documenting live playlist generation, the consolidated "Build your playlist" block, automatic Invidious loading, and per-unrecognized-line searches; remove references to the generate button, iframe preview, and browse toggle
- [X] T012 Perform accessibility, responsive, and security check across `src/tools/playlist-builder.njk`, `src/assets/js/playlist-builder.js`, and `src/assets/css/playlist-builder.css`: verify labels, ARIA live regions, focus management, keyboard operation, no horizontal scroll at 360 px and 1920 px, safe DOM `textContent` rendering, and no storage/analytics/secrets
- [X] T013 Run full quickstart validation from `specs/005-live-playlist-invidious/quickstart.md`: execute `npm test` and `BASE_PATH=/webtools/ npm run build`, inspect `_site/tools/playlist-builder/index.html` for links/assets, and fix any regressions

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately.
- **Foundational (Phase 2)**: Depends on Setup; T003 green baseline blocks all user stories.
- **User Story 1 (Phase 3)**: Depends on Foundational.
- **User Story 2 (Phase 4)**: Depends on Foundational and US1 restructured markup/JS (T005, T006).
- **Polish (Phase 5)**: Depends on both user stories being complete.

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 2 — no dependency on US2.
- **US2 (P1)**: Depends on US1 layout/JS restructuring (T005, T006); discovery auto-load and term sync integrate into the same files sequentially.

### Within Each User Story

- US1: T004 (test) before T005–T007; T005, T006, T007 touch different files and can run in parallel.
- US2: T008 (test) before T009 and T010; T009 edits `playlist-builder.js` before T010 edits the same file.

### Parallel Opportunities

- Phase 1: T002 with T001.
- US1: T005, T006, T007 parallel after T004 (different files).
- US2 test T008 can be authored alongside US1 work once the expected behavior is clear.

---

## Parallel Example: User Story 1

```text
# After Phase 2, update tests first:
Task: "Update tests/e2e/playlist-builder.spec.js for live generation and consolidated layout"

# After updated tests fail, launch independent implementation files together:
Task: "Restructure src/tools/playlist-builder.njk"
Task: "Update src/assets/js/playlist-builder.js for live draft rendering"
Task: "Update src/assets/css/playlist-builder.css for the new layout"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup verification.
2. Complete Phase 2: Baseline `npm test`.
3. Complete Phase 3: US1 live link/message in "Build your playlist", discovery block moved.
4. **STOP and VALIDATE**: run T004 and manually confirm live link generation without a button.

### Incremental Delivery

1. Complete Setup + Foundational → green baseline.
2. Deliver US1 → live generation and new layout tested independently.
3. Deliver US2 → automatic Invidious loading and per-unrecognized-line searches tested independently.
4. Complete Polish → docs, accessibility/security check, full quickstart validation.

### Parallel Team Strategy

1. Complete Setup + Foundational together.
2. Once the baseline is green, assign US1 markup/JS/CSS in parallel; US2 tests can be prepared alongside.
3. Rejoin for US2 auto-load and term sync in `playlist-builder.js`, then run Polish.

---

## Notes

- `[P]` tasks touch different files and have no incomplete-task dependency.
- `[US1]`, `[US2]` labels trace each story task to the spec; setup/foundational/polish tasks have no story label.
- All constrained fields from `data-model.md` are cited in implementing tasks: `Playlist draft.title`, `Playlist draft.entriesText`, `Playlist draft.validVideoIds`, `Playlist draft.invalidEntries`, `Playlist draft.duplicateEntries`, `Playlist draft.playlistUrl`, `Playlist draft.validationErrors` in T005/T006; `Invidious discovery view.open`, `Invidious discovery view.instances`, `Invidious discovery view.selectedHost`, `Invidious discovery view.searchTabs`, `Invidious discovery view.currentVideo` in T005/T009/T010; `Invidious search term.query`, `Invidious search term.results`, `Invidious search term.resultsStatus`, `Invidious search term.resultsError` in T008/T010.
- Shared theme, catalog data, and all other tools remain unchanged.
