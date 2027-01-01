---
description: "Task list for Playlist Entry Controls and Invidious Block Cleanup"
---

# Tasks: Playlist Entry Controls and Invidious Block Cleanup

**Input**: Design documents from `/specs/006-playlist-entry-controls/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [quickstart.md](./quickstart.md)

**Tests**: Included (Playwright E2E + build).

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup (Shared Infrastructure)

- [X] T001 Verify npm manifest, Eleventy config, Playwright config, ignores, and shared site config/layout/catalog/translations are intact per `plan.md` (no changes required)

## Phase 2: Foundational (Blocking Prerequisites)

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T002 Run `npm test` and confirm the existing suite passes as the baseline

**Checkpoint**: Green baseline confirmed.

## Phase 3: User Story 1 - Clean up Invidious block (Priority: P1) 🎯 MVP

**Goal**: Only the "Current video" panel is removed; full-width disclaimer at bottom; block widths tuned.

**Independent Test**: Confirm "Current video" panel absent, disclaimer full width at bottom of Invidious block, results and embedded player remain, no horizontal scroll at 360–1920 px.

### Tests for User Story 1

- [X] T003 [P] [US1] Update `tests/e2e/invidious-browser.spec.js` to remove assertions on `#current-video-label`, `#add-current-video`, and `#open-current-video`, and assert `data-model.md` `Invidious disclaimer.text` and `Invidious disclaimer.width` plus no horizontal scroll

### Implementation for User Story 1

- [X] T004 [US1] Remove `#current-video-panel` from `src/tools/playlist-builder.njk` and its wiring in `src/assets/js/playlist-builder.js`; add the full-width `data-model.md` `Invidious disclaimer.text` at the bottom of the Invidious block with `data-i18n` keys in `src/assets/i18n/playlist-builder.{en,pt,es}.json`
- [X] T005 [P] [US1] Tune block widths in `src/assets/css/playlist-builder.css` for `data-model.md` `Invidious disclaimer.width` and the new controls without horizontal scrolling from 360 px through 1920 px

**Checkpoint**: US1 independently testable.

## Phase 4: User Story 2 - Per-entry Remove and Play/Stop controls (Priority: P1)

**Goal**: Each displayed playlist entry has Remove and Play/Stop buttons; hidden YouTube embed player below the entries input.

**Independent Test**: Enter two valid entries; each shows Remove and Play; press Play on one, verify hidden player appears below the input auto-playing that video and its button becomes Stop; press Stop and verify hidden; press Remove and verify entry line removed and live link updated.

### Tests for User Story 2

- [X] T006 [P] [US2] Update `tests/e2e/playlist-builder.spec.js` to assert `data-model.md` `Playlist entry item.removeControl` and `Playlist entry item.playControl`, `Inline playback state.visible` false initially, Play/Stop toggling and iframe `src`, and Remove deleting the entry line per FR-007

### Implementation for User Story 2

- [X] T007 [US2] Add the displayed entry list and hidden inline player markup to `src/tools/playlist-builder.njk` and styles to `src/assets/css/playlist-builder.css` per `data-model.md` `Playlist entry item.*` and `Inline playback state.visible`
- [X] T008 [US2] Implement entry list rendering, Remove deleting the line from `#playlist-entries` with live draft/message recomputation, and Play/Stop YouTube embed (`https://www.youtube.com/embed/<videoId>?autoplay=1`) in `src/assets/js/playlist-builder.js`, validating `Playlist entry item.videoId` against `VIDEO_ID_PATTERN`; add `en`/`pt`/`es` labels (depends on T007)

**Checkpoint**: Both user stories independently functional.

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T009 Perform accessibility, responsive, and security check across `src/tools/playlist-builder.njk`, `src/assets/js/playlist-builder.js`, `src/assets/css/playlist-builder.css`, and `tests/e2e/`: labels, live regions, keyboard, no horizontal scroll 360–1920 px in en/pt/es, no unsafe sinks
- [X] T010 Run full quickstart validation (`npm test`, `BASE_PATH=/webtools/ npm run build`) and fix regressions

## Dependencies & Execution Order

- Setup (T001) → Foundational (T002) → US1 (T003–T005) and US2 (T006–T008, sequential JS/CSS) → Polish (T009–T010).
- T004 and T005 can run in parallel; T006 before T007/T008.

## Parallel Example: User Story 1

```text
Task: "Update tests/e2e/invidious-browser.spec.js"
Task: "Remove #current-video-panel and add disclaimer"
Task: "Tune block widths in src/assets/css/playlist-builder.css"
```

## Implementation Strategy

1. Verify setup and baseline.
2. Deliver US1 (Invidious cleanup) and validate.
3. Deliver US2 (entry list + inline player) and validate.
4. Polish and full verification.

## Notes

- `[P]` tasks touch different files.
- 008 (inline result player) supersedes 006's Q1=B decision for Invidious player placement; implement 006 before 008.
