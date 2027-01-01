---
description: "Task list for Remove Source View Tool"
---

# Tasks: Remove Source View Tool

**Input**: Design documents from `/specs/003-remove-source-view/`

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

**Purpose**: Verify existing shared tooling and configuration before the removal

- [X] T001 Verify the npm project manifest and dependencies in `package.json` and `package-lock.json`, Eleventy config in `eleventy.config.js`, Playwright config in `playwright.config.js`, and repository ignores in `.gitignore` per `plan.md` (no changes required)
- [X] T002 [P] Verify central site configuration in `src/_data/site.json` and the shared base layout in `src/_includes/layouts/base.njk` are intact (no changes required)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish a green baseline before removing functionality

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T003 Run `npm test` and confirm the existing unit, E2E, and build suite passes as the pre-removal baseline

**Checkpoint**: Green baseline confirmed; removal can proceed.

---

## Phase 3: User Story 1 - Remove the Source View tool from the portfolio (Priority: P1) 🎯 MVP

**Goal**: The Source View tool is no longer listed in the catalog or published as a dedicated page, while the remaining tools, home palette, and documentation are intact.

**Independent Test**: Open the catalog home page, verify no Source View entry appears and every remaining tool's page opens, then confirm no source view page or functionality is present in the published site.

### Tests for User Story 1

> Update tests before removing implementation so the updated expectations fail against the current site.

- [X] T004 [P] [US1] Update `tests/e2e/catalog.spec.js` to remove Source View-specific assertions, assert only remaining catalog tools are listed, and keep the home page monochrome palette and shared theme assertions
- [X] T005 [P] [US1] Delete the obsolete Source View test files `tests/unit/source-view.test.mjs` and `tests/e2e/source-view.spec.js`

### Implementation for User Story 1

- [X] T006 [US1] Remove the Source View entry from `src/_data/tools.json` per `data-model.md` `Tool catalog.id`, `Tool catalog.name`, `Tool catalog.description`, `Tool catalog.url`, `Tool catalog.status` so no entry with id `source-view` or name `Source View` remains and every remaining entry maps to a dedicated page
- [X] T007 [P] [US1] Delete the dedicated Source View tool page `src/tools/source-view.njk` and its Source View-only assets `src/assets/css/source-view.css` and `src/assets/js/lib/source-view.js` per `data-model.md` `Published site.pages` and `Published site.assets`
- [X] T008 [P] [US1] Confirm `src/index.njk` continues to reference `/assets/css/home.css` and that `src/assets/css/home.css` is unchanged, preserving the home page black-and-white palette per FR-004
- [X] T009 [P] [US1] Update `README.md` to remove all Source View references and describe only the remaining tools per FR-006
- [X] T010 [US1] Verify no Source View links or asset references remain in `src/` or generated `_site/` per `data-model.md` `Published site.internalLinks`

**Checkpoint**: User Story 1 is independently testable: only remaining tools are listed, no Source View page or assets exist, and the home palette is unchanged.

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Full verification and constitution compliance check

- [X] T011 Run full quickstart validation from `specs/003-remove-source-view/quickstart.md`: execute `npm test` and `BASE_PATH=/webtools/ npm run build`, inspect `_site/index.html` and `_site/tools/playlist-builder/index.html` for links/assets, confirm no `_site/tools/source-view/index.html` or Source View-only assets exist, and fix any regressions
- [X] T012 Perform a security and privacy check across `src/`: confirm no secrets, no unsafe DOM sinks, no unvalidated user-controlled URLs, and no storage or analytics per constitution V

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately.
- **Foundational (Phase 2)**: Depends on Setup; T003 must establish a green baseline before any removal.
- **User Story 1 (Phase 3)**: Depends on Foundational.
- **Polish (Phase 4)**: Depends on User Story 1 completion.

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 2 — the only user story in this feature.

### Within Each User Story

- Test tasks T004 and T005 run before implementation tasks T006–T010.
- T006 (catalog entry) and T007 (page/assets) can run in parallel after tests are updated.
- T008, T009 can run in parallel with T006/T007 (different files).
- T010 depends on T006, T007, and a fresh build to verify generated links/assets.

### Parallel Opportunities

- Phase 1: T002 can run alongside T001.
- US1 tests: T004 and T005 are parallel (different files).
- US1 implementation: T006, T007, T008, T009 touch different files and can run in parallel.

---

## Parallel Example: User Story 1

```text
# After Phase 2, launch test updates together:
Task: "Update tests/e2e/catalog.spec.js"
Task: "Delete tests/unit/source-view.test.mjs and tests/e2e/source-view.spec.js"

# After tests are updated, launch independent implementation files together:
Task: "Remove the Source View entry from src/_data/tools.json"
Task: "Delete src/tools/source-view.njk, src/assets/css/source-view.css, and src/assets/js/lib/source-view.js"
Task: "Update README.md"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup verification.
2. Complete Phase 2: Baseline `npm test`.
3. Complete Phase 3: US1 removal (catalog, page/assets, tests, docs).
4. **STOP and VALIDATE**: run T011 full quickstart validation and T012 security check.
5. This is the entire feature scope.

### Incremental Delivery

1. Complete Setup + Foundational → green baseline.
2. Deliver US1 → Source View fully removed with all remaining verification passing.
3. Complete Polish → docs, link integrity, security/privacy check, full quickstart validation.

### Parallel Team Strategy

1. Complete Setup + Foundational together.
2. Once the baseline is green, assign test updates and implementation file deletions in parallel.
3. Rejoin for final verification (T011, T012).

---

## Notes

- `[P]` tasks touch different files and have no incomplete-task dependency.
- `[US1]` labels trace the story task to the spec; setup/foundational/polish tasks have no story label.
- All constrained fields from `data-model.md` are cited in implementing tasks: `Tool catalog.id`, `Tool catalog.name`, `Tool catalog.description`, `Tool catalog.url`, `Tool catalog.status` in T006; `Published site.pages`, `Published site.assets` in T007; `Published site.internalLinks` in T010.
- `src/assets/css/home.css`, `src/index.njk`, `src/assets/css/theme.css`, and `src/_data/site.json` are intentionally preserved (FR-004, FR-003).
- Verify the updated E2E expectations fail before removing implementation, and pass at the checkpoint.
