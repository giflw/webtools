---
description: "Task list for Share Button with Copy, WhatsApp, Telegram, and Email"
---

# Tasks: Share Button with Copy, WhatsApp, Telegram, and Email

**Input**: Design documents from `/specs/010-share-button/`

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
- [X] T002 [P] Verify shared base layout in `src/_includes/layouts/base.njk`, shared theme in `src/assets/css/theme.css`, catalog in `src/_data/tools.json`, and site translation JSON in `src/assets/i18n/site.{en,pt,es}.json` are intact (no changes required)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish a green baseline before changing the tool

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T003 Run `npm test` and confirm the existing unit, E2E, and build suite passes as the pre-change baseline

**Checkpoint**: Green baseline confirmed; user story implementation can begin.

---

## Phase 3: User Story 1 - Share content through the preferred channel (Priority: P1) 🎯 MVP

**Goal**: A Share button in the YouTube Playlist Builder reveals Copy, WhatsApp, Telegram, and Email options for a message built from each playlist entry's video title plus the generated link; the standalone Invidious search input is removed.

**Independent Test**: With a title and valid entries available, verify the message shows each entry's video title on its own line, a blank line, and the playlist link; activate Share, verify the four options, choose Copy and confirm the exact message is copied, and verify the Invidious search input is gone.

### Tests for User Story 1

> Write/update tests first and confirm they fail before implementation.

- [X] T004 [P] [US1] Write Node unit tests in `tests/unit/share.test.mjs` covering `data-model.md` `Share content (video-title message).lines`, `Share content (video-title message).playlistUrl`, `Share content (video-title message).text` (known titles, ID/original-text fallback, blank line + link, empty state) and `Share option.target` encoded WhatsApp/Telegram/email URLs
- [X] T005 [P] [US1] Update `tests/e2e/playlist-builder.spec.js` and `tests/e2e/invidious-browser.spec.js` to assert `Share content (video-title message).text`, `Share option.id` four options, Copy/external/Escape behavior, and removal of the Invidious search input (driving searches from playlist entry lines)

### Implementation for User Story 1

- [X] T006 [US1] Implement pure helpers in `src/assets/js/lib/share.js` for `data-model.md` `Share content (video-title message).lines`, `Share content (video-title message).playlistUrl`, `Share content (video-title message).text` (using `createMessage`) and `Share option.id`, `Share option.target` (encoded `wa.me`, `t.me/share/url`, `mailto:` URLs)
- [X] T007 [US1] Add the in-memory `data-model.md` `Video title map.videoId` and `Video title map.title` in `src/assets/js/playlist-builder.js`, populate it when results are selected or added, switch `updateMessage()` to the video-title message (no search-term lines), and hide/disable Share when `Share content (video-title message).text` is empty (depends on T006)
- [X] T008 [US1] Add the Share disclosure button and four-option menu to `src/tools/playlist-builder.njk` and wire click/Escape/copy/external-open/focus-return behavior in `src/assets/js/playlist-builder.js` per `data-model.md` `Share option.id`, `Share option.labelKey`, `Share option.target` (depends on T006, T007)
- [X] T009 [P] [US1] Update `src/assets/i18n/playlist-builder.en.json`, `playlist-builder.pt.json`, and `playlist-builder.es.json` with Share button, option, and status strings per `data-model.md` `Share option.labelKey`, and remove obsolete Invidious search-form strings
- [X] T010 [US1] Remove `#invidious-search-form` (search textarea and Search button) from `src/tools/playlist-builder.njk` and its listeners from `src/assets/js/playlist-builder.js`, keeping automatic per-unrecognized-line `runTermSearches`, result tabs, per-result **+** buttons, and trending browsing

**Checkpoint**: US1 independently testable: Share options and video-title message work, and the Invidious search input is gone.

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Documentation, accessibility/security checks, and full validation

- [X] T011 Update `README.md` documenting the Share button options, video-title message, and removal of the standalone Invidious search input
- [X] T012 Perform accessibility, responsive, and security check across `src/tools/playlist-builder.njk`, `src/assets/js/playlist-builder.js`, `src/assets/js/lib/share.js`, and `src/assets/css/playlist-builder.css`: keyboard/Escape, ARIA live status, `noopener noreferrer`, localized labels in `en`/`pt`/`es`, no horizontal scroll at 360 px and 1920 px, no backend/storage/analytics/secrets
- [X] T013 Run full quickstart validation from `specs/010-share-button/quickstart.md`: execute `npm test` and `BASE_PATH=/webtools/ npm run build`, inspect `_site/tools/playlist-builder/index.html` for links/assets, and fix any regressions

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately.
- **Foundational (Phase 2)**: Depends on Setup; T003 green baseline blocks all user stories.
- **User Story 1 (Phase 3)**: Depends on Foundational.
- **Polish (Phase 4)**: Depends on US1 completion.

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 2 — the only user story in this feature.

### Within Each User Story

- Tests T004 and T005 before T006–T010.
- T006 before T007 and T008; T007 before T008; T009 can run in parallel with T006–T008.
- T010 edits `playlist-builder.njk` and `playlist-builder.js` sequentially after T007/T008 to avoid file conflicts.

### Parallel Opportunities

- Phase 1: T002 with T001.
- US1: T004, T005, T009 touch distinct files and can run in parallel.

---

## Parallel Example: User Story 1

```text
# After Phase 2, launch test authoring and translation updates together:
Task: "Write tests/unit/share.test.mjs"
Task: "Update tests/e2e/playlist-builder.spec.js and tests/e2e/invidious-browser.spec.js"
Task: "Update src/assets/i18n/playlist-builder.{en,pt,es}.json"

# After tests fail, implement pure helpers and state:
Task: "Implement src/assets/js/lib/share.js"
Task: "Add the video title map and video-title message in src/assets/js/playlist-builder.js"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup verification.
2. Complete Phase 2: Baseline `npm test`.
3. Complete Phase 3: US1 Share button, video-title message, and Invidious search input removal.
4. **STOP and VALIDATE**: run T004/T005 and manually confirm the four share options and message.
5. Complete Polish; this is the entire feature scope.

### Incremental Delivery

1. Complete Setup + Foundational → green baseline.
2. Deliver US1 → sharing and message behavior tested independently.
3. Complete Polish → docs, accessibility/security checks, full quickstart validation.

### Parallel Team Strategy

1. Complete Setup + Foundational together.
2. Once the baseline is green, assign tests, translation JSON, and pure share helpers in parallel.
3. Rejoin for DOM wiring, Invidious search-form removal, and final verification.

---

## Notes

- `[P]` tasks touch different files and have no incomplete-task dependency.
- `[US1]` labels trace the story task to the spec; setup/foundational/polish tasks have no story label.
- All constrained fields from `data-model.md` are cited in implementing tasks: `Video title map.videoId`, `Video title map.title` in T007; `Share content (video-title message).lines`, `Share content (video-title message).playlistUrl`, `Share content (video-title message).text` in T004/T006/T007; `Share option.id`, `Share option.labelKey`, `Share option.target` in T004/T006/T008/T009.
- Shared theme, catalog data, home page, Base64 tool, and i18n locale logic remain unchanged.
