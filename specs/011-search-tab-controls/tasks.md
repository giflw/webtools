---
description: "Task list for Search Tab Controls and Per-Entry Re-Search"
---

# Tasks: Search Tab Controls and Per-Entry Re-Search

**Input**: Design documents from `/specs/011-search-tab-controls/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [quickstart.md](./quickstart.md); feature 006's per-entry list (implemented)

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup (Shared Infrastructure)

- [X] T001 Verify existing tooling, ignores, shared layout/theme/catalog/i18n and feature 006's per-entry list with Remove buttons are present per `plan.md`

## Phase 2: Foundational (Blocking Prerequisites)

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T002 Run `npm test` and confirm green baseline

**Checkpoint**: Prerequisites confirmed and green baseline established.

## Phase 3: User Story 1 - Manage Invidious result tabs (Priority: P1) 🎯 MVP

**Goal**: Close button on each search result tab; chip-style auto-close toggle enabled by default.

**Independent Test**: Create two term tabs, close one; add a result from the other with auto-close enabled (tab closes) and disabled (tab stays).

### Tests for User Story 1

- [X] T003 [P] [US1] Write Node unit tests in `tests/unit/search-tabs.test.mjs` covering `data-model.md` `Search result tab.key`, `Search result tab.results`, `Search result tab.resultsStatus`, `Search result tab.resultsError`, `Search result tab.closeLabelKey`, `Auto-close chip toggle.enabled`, `Auto-close chip toggle.style`, and `Entry search action.term`, `Entry search action.key`, `Entry search action.action`
- [X] T004 [P] [US1] Update `tests/e2e/invidious-browser.spec.js` with assertions for tab close buttons discarding `Search result tab.results` and `Auto-close chip toggle.enabled` default/toggle behavior

### Implementation for User Story 1

- [X] T005 [US1] Implement pure helpers in `src/assets/js/lib/search-tabs.js` for `data-model.md` `Search result tab.key` normalization, `closeTabByKey` discarding `Search result tab.results`, and `selectOrCreateTab` for `Entry search action.key`/`Entry search action.action`
- [X] T006 [US1] Render a labelled close button per `data-model.md` `Search result tab.closeLabelKey` in `renderResults()` of `src/assets/js/playlist-builder.js`, wire close to discard cached results and abort in-flight requests, and select the next tab or default view
- [X] T007 [US1] Add the chip-style `Auto-close chip toggle` (default `Auto-close chip toggle.enabled` true) to `src/tools/playlist-builder.njk`, styles to `src/assets/css/playlist-builder.css`, and close-originating-tab behavior on add in `src/assets/js/playlist-builder.js`
- [X] T008 [P] [US1] Add `en`, `pt`, and `es` labels for tab close, auto-close chip, and entry search to `src/assets/i18n/playlist-builder.{en,pt,es}.json`

**Checkpoint**: US1 independently testable.

## Phase 4: User Story 2 - Re-search from a playlist entry (Priority: P1)

**Goal**: Search button beside each Remove button creates/selects a result tab for the raw entry text/ID.

**Independent Test**: Activate an entry's search button; verify a tab for its raw text/ID is created and selected; activate again and verify the same tab is selected without duplication.

### Tests for User Story 2

- [X] T009 [P] [US2] Extend `tests/e2e/invidious-browser.spec.js` with assertions for `data-model.md` `Entry search action.term`, `Entry search action.key`, and `Entry search action.action` (create vs select without duplicate, no-host error)

### Implementation for User Story 2

- [X] T010 [US2] Add the per-entry search button beside Remove in `renderEntryList()` of `src/assets/js/playlist-builder.js` per `data-model.md` `Entry search action.term`, `Entry search action.key`, `Entry search action.action` (depends on T005, T008)

**Checkpoint**: Both user stories independently functional.

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T011 Update `README.md` documenting tab close, auto-close chip, and per-entry search button
- [X] T012 Perform accessibility, responsive, and security check in en/pt/es (labels, `aria-pressed`, keyboard, no horizontal scroll 360–1920 px, no unsafe sinks)
- [X] T013 Run full quickstart validation (`npm test`, `BASE_PATH=/webtools/ npm run build`) and fix regressions

## Dependencies & Execution Order

- T001 → T002 → T003/T004 (tests first) → T005–T008 → T009/T010 → T011–T013.

## Implementation Strategy

1. Verify setup and baseline.
2. Write unit/E2E tests for close, auto-close, and entry search.
3. Implement pure helpers, tab close UI, chip toggle, and entry search button.
4. Polish and full verification.

## Notes

- `[P]` tasks touch different files.
- 011 builds on 006's per-entry list; implemented after 006 and 008.
