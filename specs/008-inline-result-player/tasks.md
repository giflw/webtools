---
description: "Task list for Inline Invidious Result Player"
---

# Tasks: Inline Invidious Result Player

**Input**: Design documents from `/specs/008-inline-result-player/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [quickstart.md](./quickstart.md)

**Tests**: Included (Playwright E2E + build).

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup (Shared Infrastructure)

- [X] T001 Verify existing tooling, ignores, and shared layout/theme/catalog/i18n are intact per `plan.md`

## Phase 2: Foundational (Blocking Prerequisites)

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T002 Run `npm test` and confirm green baseline

**Checkpoint**: Green baseline confirmed.

## Phase 3: User Story 1 - Play a selected result inline (Priority: P1) 🎯 MVP

**Goal**: Embedded Invidious player opens inside the selected result below its icon/description, auto-plays, and moves when another result is selected; separate player area is gone.

**Independent Test**: Select first result and verify inline player below its icon/description; select second result and verify player moves; clear selection and verify no player.

### Tests for User Story 1

- [X] T003 [P] [US1] Update `tests/e2e/invidious-browser.spec.js` to assert `data-model.md` `Inline result player.src` inside the selected result, autoplay, player moving between results, and `Inline result player.fallbackLink` on timeout/error

### Implementation for User Story 1

- [X] T004 [US1] Remove the separate player area (`#player-frame-wrap`, `#player-placeholder`, `#invidious-player`, `#player-status`, `#player-warning`) from `src/tools/playlist-builder.njk` and `src/assets/js/playlist-builder.js`, and add `data-model.md` `Inline result player.status`/`Inline result player.fallbackLink` labels to `src/assets/i18n/playlist-builder.{en,pt,es}.json`
- [X] T005 [US1] Render the inline auto-playing player and fallback guidance inside the selected result in `renderResults()` of `src/assets/js/playlist-builder.js` per `data-model.md` `Inline result player.videoId`, `Inline result player.src`, `Inline result player.status`, and add styles in `src/assets/css/playlist-builder.css` (depends on T004)

**Checkpoint**: US1 independently testable.

## Phase 4: Polish & Cross-Cutting Concerns

- [X] T006 Perform accessibility, responsive, and security check: labelled iframe/fallback, keyboard, no horizontal scroll 360–1920 px in en/pt/es, `buildEmbedUrl` validation, no unsafe sinks
- [X] T007 Run full quickstart validation (`npm test`, `BASE_PATH=/webtools/ npm run build`) and fix regressions

## Dependencies & Execution Order

- T001 → T002 → T003 (tests first) → T004 → T005 → T006–T007.

## Implementation Strategy

1. Verify setup and baseline.
2. Update E2E expectations to inline player.
3. Remove separate player area and render inline player with fallback.
4. Polish and full verification.

## Notes

- 008 supersedes 006's Q1=B decision for Invidious player placement; implemented after 006.
