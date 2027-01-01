---
description: "Task list for Internationalization (en, pt, es)"
---

# Tasks: Internationalization (en, pt, es)

**Input**: Design documents from `/specs/007-internationalization/`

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

- [X] T001 Verify npm manifest/dependencies in `package.json` and `package-lock.json`, Eleventy config in `eleventy.config.js` (including passthrough copy of `src/assets`), Playwright config in `playwright.config.js`, and ignores in `.gitignore` per `plan.md` (no changes required)
- [X] T002 [P] Verify central site configuration in `src/_data/site.json` and catalog in `src/_data/tools.json` are intact (no changes required)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish a green baseline before adding translations

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T003 Run `npm test` and confirm the existing unit, E2E, and build suite passes as the pre-change baseline

**Checkpoint**: Green baseline confirmed; user story implementation can begin.

---

## Phase 3: User Story 1 - Automatically select the visitor's language (Priority: P1) 🎯 MVP

**Goal**: English, Portuguese, and Spanish translations from global and per-tool JSON resources are applied automatically from the browser locale with English fallback.

**Independent Test**: Emulate browser locales `en`, `pt`, `pt-BR`, `es`, `es-MX`, and an unsupported locale; verify declared translated content on home and tool pages and zero missing-key placeholders.

### Tests for User Story 1

> Write these tests first and confirm they fail before implementing the i18n module.

- [X] T004 [P] [US1] Write Node unit tests in `tests/unit/i18n.test.mjs` covering `data-model.md` `Locale.code`, `Locale.source`, `Locale.rawBrowserLocale` (query parameter, regional variants, unsupported fallback) and `TranslationResource.entries` English key fallback with no raw keys displayed
- [X] T005 [P] [US1] Write Playwright E2E tests in `tests/e2e/i18n.spec.js` covering automatic `Locale.code` selection for `en`, `pt`, `pt-BR`, `es`, `es-MX`, and unsupported locales on `/` and tool pages, asserting `TranslationResource.scope` and `TranslationResource.path` resources load and no raw keys appear

### Implementation for User Story 1

- [X] T006 [US1] Create global translation JSON files `src/assets/i18n/site.en.json`, `src/assets/i18n/site.pt.json`, and `src/assets/i18n/site.es.json` conforming to `data-model.md` `TranslationResource.scope`, `TranslationResource.language`, `TranslationResource.entries`, `TranslationResource.path` for shared shell, home page, catalog names/descriptions keyed by tool IDs, and language selector labels
- [X] T007 [P] [US1] Create per-tool translation JSON files `src/assets/i18n/playlist-builder.{en,pt,es}.json` and `src/assets/i18n/base64-tool.{en,pt,es}.json` per `data-model.md` `TranslationResource.scope`, `TranslationResource.language`, `TranslationResource.entries`, `TranslationResource.path` (English values matching existing UI strings exactly)
- [X] T008 [US1] Implement `src/assets/js/lib/i18n.js` and `src/assets/js/i18n-boot.js` resolving `data-model.md` `Locale.code`, `Locale.source`, `Locale.rawBrowserLocale` (query → browser base language → English fallback), loading global + page tool JSON via base path, applying `data-i18n` values with `textContent`/safe attributes, falling back to English `TranslationResource.entries`, setting `document.documentElement.lang`, and rewriting internal links with the active `?lang=` parameter
- [X] T009 [US1] Add `data-i18n` keys to shared shell in `src/_includes/layouts/base.njk` and home/catalog strings in `src/index.njk` (depends on T006 keys)

**Checkpoint**: US1 is independently testable: locale auto-selection and translated shell/home/tool strings work with English fallback.

---

## Phase 4: User Story 2 - Change language with a native-spelling header selector (Priority: P1)

**Goal**: A header language selector labelled **English**, **Português**, **Español** lets visitors switch language immediately and keep the choice while navigating.

**Independent Test**: Open the site with an English locale, choose **Español** from the header, verify immediate Spanish content and active indication, then navigate to another tool page and confirm Spanish remains active; repeat for **Português** and **English**.

### Tests for User Story 2

> Extend tests before implementing the selector behavior.

- [X] T010 [P] [US2] Extend `tests/e2e/i18n.spec.js` with assertions for `data-model.md` `LanguageSelector.options`, `LanguageSelector.activeCode`, `LanguageSelector.location`: exact native labels, active indication, immediate switch, in-visit persistence across navigation, and no horizontal scroll at 360 px and 1920 px in all three languages

### Implementation for User Story 2

- [X] T011 [US2] Add the header language selector to `src/_includes/layouts/base.njk` per `data-model.md` `LanguageSelector.options`, `LanguageSelector.activeCode`, `LanguageSelector.location` and wire click/selection in `src/assets/js/lib/i18n.js` to update `Locale.code` and carry `?lang=` on internal links (depends on T008, T009)
- [X] T012 [US2] Add `data-i18n` keys to `src/tools/playlist-builder.njk` and `src/tools/base64-tool.njk` so all visible tool text uses the active language (depends on T007 keys, T008 engine)

**Checkpoint**: Both user stories work independently; selector and auto-detection share one locale state.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Documentation, accessibility/security checks, and full validation

- [X] T013 Update `README.md` documenting supported locales, global and per-tool JSON resources, browser-locale auto-selection, `?lang=` in-visit persistence, and how to add translations for a new tool or language
- [X] T014 Perform accessibility, responsive, and security check in `en`, `pt`, and `es`: verify native-spelling labels, `lang` attribute, keyboard operation, WCAG 2.1 AA contrast, no horizontal scroll at 360 px and 1920 px, `textContent` translation application, and no cookies/localStorage/secrets/analytics
- [X] T015 Run full quickstart validation from `specs/007-internationalization/quickstart.md`: execute `npm test` and `BASE_PATH=/webtools/ npm run build`, confirm `/assets/i18n/` JSON and internal links resolve under `/webtools/`, and fix any regressions

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately.
- **Foundational (Phase 2)**: Depends on Setup; T003 green baseline blocks all user stories.
- **User Story 1 (Phase 3)**: Depends on Foundational.
- **User Story 2 (Phase 4)**: Depends on Foundational and US1 i18n engine + global resources (T006, T008).
- **Polish (Phase 5)**: Depends on both user stories being complete.

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 2 — no dependency on US2.
- **US2 (P1)**: Depends on US1 engine and shared resources; T012 can run in parallel with T011 once T007/T008 exist.

### Within Each User Story

- US1: T004 and T005 (tests) before T006–T009; T006 and T007 can run in parallel; T008 depends on resource schemas; T009 depends on T006 keys.
- US2: T010 (test) before T011 and T012; T011 depends on T008/T009; T012 depends on T007/T008.

### Parallel Opportunities

- Phase 1: T002 with T001.
- US1: T004, T005, T006, T007 touch distinct files and can run in parallel.
- US2: T011 (layout/engine wiring) and T012 (tool pages) touch different files and can run in parallel after dependencies.

---

## Parallel Example: User Story 1

```text
# After Phase 2, launch test authoring and resource creation together:
Task: "Write tests/unit/i18n.test.mjs"
Task: "Write tests/e2e/i18n.spec.js"
Task: "Create src/assets/i18n/site.{en,pt,es}.json"
Task: "Create src/assets/i18n/playlist-builder.{en,pt,es}.json and base64-tool.{en,pt,es}.json"

# After tests fail, implement the engine and markup:
Task: "Implement src/assets/js/lib/i18n.js and src/assets/js/i18n-boot.js"
Task: "Add data-i18n keys to src/_includes/layouts/base.njk and src/index.njk"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup verification.
2. Complete Phase 2: Baseline `npm test`.
3. Complete Phase 3: US1 locale detection, global/per-tool JSON, and translated shell/home/tool strings.
4. **STOP and VALIDATE**: run T004/T005 and manually check `pt`, `es`, and unsupported locales.
5. Deploy/demo automatic locale selection before adding the manual selector.

### Incremental Delivery

1. Complete Setup + Foundational → green baseline.
2. Deliver US1 → automatic en/pt/es selection tested independently.
3. Deliver US2 → header native-spelling selector and full tool-page translations tested independently.
4. Complete Polish → docs, accessibility/security check, full quickstart validation.

### Parallel Team Strategy

1. Complete Setup + Foundational together.
2. Once the baseline is green, assign translation JSON files, i18n engine, and test authoring in parallel.
3. Rejoin for markup wiring, selector integration, and final verification.

---

## Notes

- `[P]` tasks touch different files and have no incomplete-task dependency.
- `[US1]`, `[US2]` labels trace each story task to the spec; setup/foundational/polish tasks have no story label.
- All constrained fields from `data-model.md` are cited in implementing tasks: `Locale.code`, `Locale.source`, `Locale.rawBrowserLocale` in T004/T005/T008/T011; `TranslationResource.scope`, `TranslationResource.language`, `TranslationResource.entries`, `TranslationResource.path` in T005/T006/T007/T008; `LanguageSelector.options`, `LanguageSelector.activeCode`, `LanguageSelector.location` in T010/T011.
- English JSON values MUST match current UI strings so existing E2E tests remain valid under `en-US`.
