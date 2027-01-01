---
description: "Task list for Base64 Encoder/Decoder Tool with Matrix Green Accent"
---

# Tasks: Base64 Encoder/Decoder Tool with Matrix Green Accent

**Input**: Design documents from `/specs/004-add-base64-tool/`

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
- [X] T002 [P] Verify central site configuration in `src/_data/site.json` and shared base layout in `src/_includes/layouts/base.njk` are intact (no changes required)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish a green baseline before adding the new tool

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T003 Run `npm test` and confirm the existing unit, E2E, and build suite passes as the pre-change baseline

**Checkpoint**: Green baseline confirmed; user story implementation can begin.

---

## Phase 3: User Story 1 - Encode and decode Base64 text (Priority: P1) 🎯 MVP

**Goal**: A dedicated catalog tool that encodes UTF-8 text to standard Base64, decodes valid Base64 back to UTF-8, rejects invalid input, and copies results accessibly.

**Independent Test**: Enter plain text, verify the Base64 output and copy it; switch to decode with a valid Base64 string and verify the original text is restored; then enter invalid Base64 and verify a clear error and no output.

### Tests for User Story 1

> Write these tests first and confirm they fail before implementing the story.

- [X] T004 [P] [US1] Write Node unit tests in `tests/unit/base64.test.mjs` covering `Base64Conversion.inputText`, `Base64Conversion.direction`, `Base64Conversion.outputText`, `Base64Conversion.error` from `data-model.md`: UTF-8 text (ASCII, emoji, non-Latin), standard Base64 encode/decode round trips, whitespace trimming, empty input, invalid/malformed Base64 rejection, and canonical validation
- [X] T005 [P] [US1] Write Playwright E2E tests in `tests/e2e/base64-tool.spec.js` covering catalog registration and navigation to `/tools/base64-tool/`, encode/decode UI, invalid Base64 error without output, copy control with status feedback, keyboard operation, and no horizontal scroll at 360 px and 1920 px

### Implementation for User Story 1

- [X] T006 [US1] Implement pure UTF-8 Base64 encode/decode and strict validation in `src/assets/js/lib/base64.js` conforming to `data-model.md` `Base64Conversion.inputText`, `Base64Conversion.direction`, `Base64Conversion.outputText`, `Base64Conversion.error` (TextEncoder + btoa, atob + fatal TextDecoder, trim surrounding whitespace, reject malformed/non-canonical Base64)
- [X] T007 [US1] Add the Base64 tool entry to `src/_data/tools.json` and create the dedicated tool page `src/tools/base64-tool.njk` at `/tools/base64-tool/` using the base layout with labelled input, encode/decode choice, result area, copy control, and status/error regions (depends on T002)
- [X] T008 [US1] Implement DOM wiring in `src/assets/js/base64-tool.js` for live conversion, safe `textContent` rendering, validation/error messages, and clipboard copy with fallback and ARIA live status (depends on T006, T007)
- [X] T009 [P] [US1] Create responsive accessible layout and control styles (no accent color overrides) in `src/assets/css/base64-tool.css` (depends on T007 markup)

**Checkpoint**: User Story 1 is independently testable: encode, decode, validation, and copy work without any color changes.

---

## Phase 4: User Story 2 - Apply a matrix green accent color to the Base64 tool (Priority: P2)

**Goal**: The Base64 tool page uses a matrix green accent in light and dark modes with WCAG 2.1 AA contrast, while other pages keep their existing accents.

**Independent Test**: View the Base64 tool page and assert matrix green accent with AA contrast in light and dark modes; confirm the Playlist Builder keeps YouTube red and the home page stays monochrome.

### Tests for User Story 2

> Write these tests first and confirm they fail before applying the accent.

- [X] T010 [P] [US2] Extend `tests/e2e/base64-tool.spec.js` with assertions that the Base64 tool uses matrix green accent tokens in light and dark modes with WCAG 2.1 AA contrast, and that `/tools/playlist-builder/` and `/` keep their existing accents

### Implementation for User Story 2

- [X] T011 [US2] Define the page-scoped matrix green accent pair in `src/assets/css/base64-tool.css` per `data-model.md` `AccentColor.accent` and `AccentColor.accentText` (light `#008000`/`#ffffff`, dark `#3fb950`/`#0d1117`), overriding `--color-accent` and `--color-accent-text` only on the Base64 tool page and leaving other pages unchanged (depends on T009)

**Checkpoint**: Both user stories work independently; accent scope is isolated to the Base64 tool page.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Documentation, accessibility/security checks, and full quickstart validation

- [X] T012 Update `README.md` documenting the Base64 Encoder/Decoder tool and its page-scoped matrix green accent
- [X] T013 Perform accessibility, security, and privacy check across `src/tools/base64-tool.njk`, `src/assets/js/base64-tool.js`, `src/assets/js/lib/base64.js`, `src/assets/css/base64-tool.css`, and `src/_data/tools.json`: verify labels, live regions, `textContent` rendering, no unsafe DOM sinks, no storage/analytics/secrets, and WCAG 2.1 AA contrast
- [X] T014 Run full quickstart validation from `specs/004-add-base64-tool/quickstart.md`: execute `npm test` and `BASE_PATH=/webtools/ npm run build`, inspect `_site/index.html` and `_site/tools/base64-tool/index.html` for links/assets, and fix any regressions

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately.
- **Foundational (Phase 2)**: Depends on Setup; T003 establishes a green baseline before all user stories.
- **User Story 1 (Phase 3)**: Depends on Foundational.
- **User Story 2 (Phase 4)**: Depends on Foundational; T010 before T011, and T011 depends on T009 stylesheet.
- **Polish (Phase 5)**: Depends on both user stories being complete.

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 2 — no dependencies on US2.
- **US2 (P2)**: Can start after Phase 2; its implementation extends the US1 stylesheet (T009).

### Within Each User Story

- US1: T004 and T005 (tests) before T006–T009; T008 depends on T006, T007; T009 depends on T007 markup.
- US2: T010 (test) before T011; T011 depends on T009.

### Parallel Opportunities

- Phase 1: T002 with T001.
- US1 tests: T004 and T005 are parallel.
- US1 implementation: T006, T007, T009 can run in parallel after their dependencies (T009 after T007 markup).
- US2 test T010 can be written alongside US1 tests once the tool page exists.

---

## Parallel Example: User Story 1

```text
# After Phase 2, launch test authoring together:
Task: "Write Node unit tests in tests/unit/base64.test.mjs"
Task: "Write Playwright E2E tests in tests/e2e/base64-tool.spec.js"

# After tests exist and fail, launch independent implementation files together:
Task: "Implement src/assets/js/lib/base64.js"
Task: "Create src/tools/base64-tool.njk and add the src/_data/tools.json entry"
Task: "Create src/assets/css/base64-tool.css (layout only)"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup verification.
2. Complete Phase 2: Baseline `npm test`.
3. Complete Phase 3: US1 Base64 tool with encode/decode, validation, and copy.
4. **STOP and VALIDATE**: run T004/T005 and manually confirm the round trip and copy behavior.
5. Deploy/demo the tool without any color change if ready.

### Incremental Delivery

1. Complete Setup + Foundational → green baseline.
2. Deliver US1 → Base64 tool tested independently (MVP!).
3. Deliver US2 → matrix green accent scoped to the Base64 tool page, tested independently.
4. Complete Polish → docs, accessibility/security checks, full quickstart validation.

### Parallel Team Strategy

1. Complete Setup + Foundational together.
2. Once the baseline is green, assign US1 logic/page/CSS and US2 test authoring in parallel.
3. Rejoin for US2 accent implementation and final verification.

---

## Notes

- `[P]` tasks touch different files and have no incomplete-task dependency.
- `[US1]`, `[US2]` labels trace each story task to the spec; setup/foundational/polish tasks have no story label.
- All constrained fields from `data-model.md` are cited in implementing tasks: `Base64Conversion.inputText`, `Base64Conversion.direction`, `Base64Conversion.outputText`, `Base64Conversion.error` in T004/T006; `AccentColor.accent`, `AccentColor.accentText` in T011.
- Shared theme (`src/assets/css/theme.css`, `src/_data/site.json`), home palette (`src/assets/css/home.css`), and Playlist Builder are intentionally unchanged (FR-007).
