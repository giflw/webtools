---
description: "Task list for Language Selector Combo Box Matching Theme Colors"
---

# Tasks: Language Selector Combo Box Matching Theme Colors

**Input**: Design documents from `/specs/009-language-selector-combobox/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [quickstart.md](./quickstart.md)

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup (Shared Infrastructure)

- [X] T001 Verify existing tooling, ignores, shared layout/theme/catalog/i18n resources are intact per `plan.md`

## Phase 2: Foundational (Blocking Prerequisites)

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T002 Run `npm test` and confirm green baseline

**Checkpoint**: Green baseline confirmed.

## Phase 3: User Story 1 - Choose a language from a theme-matched combo box (Priority: P1) 🎯 MVP

**Goal**: Single native combo box in shared header with native-spelling labels, reflecting and changing the active locale, styled with theme colors.

**Independent Test**: Open pages in `en`/`pt`/`es`, verify one combo box whose value matches the active language, switch options and verify immediate localization and `?lang=` persistence.

### Tests for User Story 1

- [X] T003 [P] [US1] Update `tests/e2e/i18n.spec.js` and `tests/e2e/catalog.spec.js` for `data-model.md` `Language combo box.value`, `Language combo box.options` (combobox role, native labels, keyboard tab order)

### Implementation for User Story 1

- [X] T004 [US1] Replace the header button group in `src/_includes/layouts/base.njk` with a labelled `<select>` per `data-model.md` `Language combo box.options` and update `updateSelectorState`/selection wiring in `src/assets/js/lib/i18n.js` per `Language combo box.value`
- [X] T005 [P] [US1] Replace `.language-option` styles with `Language combo box.style` theme-matched rules in `src/assets/css/theme.css` (background, text, border, focus, options in light/dark and page-scoped palettes)

**Checkpoint**: US1 independently testable.

## Phase 4: Polish & Cross-Cutting Concerns

- [X] T006 Perform accessibility, responsive, and security check: labelled combobox, keyboard, WCAG 2.1 AA contrast, no horizontal scroll 360–1920 px in en/pt/es, no storage/backend/secrets
- [X] T007 Run full quickstart validation (`npm test`, `BASE_PATH=/webtools/ npm run build`) and fix regressions

## Dependencies & Execution Order

- T001 → T002 → T003 (tests first) → T004/T005 → T006–T007.

## Implementation Strategy

1. Verify setup and baseline.
2. Update E2E expectations to combobox.
3. Replace markup, wiring, and styles.
4. Polish and full verification.

## Notes

- Independent of features 006/008/011; implemented last in the ordered sequence.
