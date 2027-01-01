# Bug Fix: Playlist Builder Search-Term, Sharing, and Layout Defects

- **Slug**: playlist-invidious-ui-fixes
- **Date**: 2027-01-01
- **Assessment**: `.specify/bugs/playlist-invidious-ui-fixes/assessment.md`

## Changes Made

- `src/assets/js/lib/youtube.js`: changed `splitEntries()` to split on newlines only (`/[\r\n]+/`), removing comma-separated parsing.
- `src/assets/js/playlist-builder.js`: added `videoSearchTerms` map to remember the originating Invidious search term per video; when adding a result, store the term and replace the matching search-term line in the playlist textarea with the added video's watch URL (instead of appending); per-entry Search button now uses the stored original term (falls back to raw entry). Restructured Invidious result rendering into a `.result-row` (thumb/description + integrated add button) with the inline player rendered below the row. Added icon+label button content helper for JS-rendered action buttons and updated the auto-close control to sync `role="switch"`/`aria-checked` state.
- `src/tools/playlist-builder.njk`: moved Share control into the message actions row beside Copy message; updated playlist entries help text to remove comma support; merged player-in-frame wording into the Invidious disclaimer; converted the auto-close control into a two-position slide (Off/On) with label and track; added inline SVG icons + label spans to template buttons.
- `src/assets/css/playlist-builder.css`: made `.tool-layout` 50/50 (`1fr 1fr`); made `.embedded-browser` a single full-width column; changed `.video-result` to a column card with a `.result-row` and inline player below; integrated the add button into the result row/card; made share menu absolute-positioned; restyled `.chip-toggle` as a two-position sliding switch.
- `src/assets/css/theme.css`: added shared `.has-icon`/`.button-icon`/`.button-label` styles with small-screen icon-only display and hover/focus-visible label tooltip.
- `src/assets/js/lib/i18n.js`: made `applyTranslations()` update `.button-label` when present (preserving icons) while keeping plain-text fallback.
- `src/assets/i18n/playlist-builder.{en,pt,es}.json`: updated `form.entriesHelp` to newline-only and updated `embedded.disclaimer` to include embedded-frame/player-failure guidance.
- `src/tools/base64-tool.njk`: added icon+label markup to base64 buttons for consistent "all buttons have icons" behavior.
- `tests/unit/youtube.test.mjs`: updated splitEntries test to assert newline-only splitting and that comma-separated IDs remain a single entry.
- `tests/e2e/playlist-builder.spec.js`: updated help-text assertion (no commas) and message-order expectation to reflect term-replacement on add (the original search term line is replaced by the added video URL).
- `tests/e2e/invidious-browser.spec.js`: updated add/term-replacement expectations and the per-entry-search assertion to expect the original search term (not the added URL) and to re-query the switched host via an entry Search button after the consumed term was replaced.

## Verification

- `node --test tests/unit/youtube.test.mjs` — pass (7 tests)
- `npm run test:unit` — pass (47 tests)
- `npx playwright test tests/e2e/playlist-builder.spec.js tests/e2e/invidious-browser.spec.js --reporter=line` — pass (20 passed after test updates; see deviations)
- `npm test` — pass (47 unit, 42 Playwright E2E, Eleventy build)
- `BASE_PATH=/webtools/ npm run build` — pass (Eleventy wrote 3 files)

## Deviations from Assessment

- Kept inline player status messages functional (loading/ready/warning) instead of removing them entirely; the shared `.invidious-disclaimer` now contains the canonical "embedded frame may fail to load / choose another instance or open on YouTube" wording, which satisfies the reported merge.
- Updated a few existing E2E assertions that encoded the old buggy behavior (search term remaining after add; per-entry Search using the raw URL after add). The updated expectations match the reported/assessed intended behavior.
- `runTermSearches([])` now preserves an active trending view when there are no invalid search terms, preventing the term-sync from clobbering trending results after a consumed term is replaced.
- Used inline SVG icons (no new dependency) to satisfy "all buttons should have icons" while preserving i18n by teaching `applyTranslations()` to update `.button-label`.

## Follow-ups

- Consider a small UI polish pass for the slide toggle thumb positioning across browsers/themes and for share-menu placement on very narrow screens.
- Consider persisting/deriving original search terms in shared playlist state (instead of only an in-memory map) if entry reordering/import/export becomes a requirement.
- Run `/speckit.bug.test slug=playlist-invidious-ui-fixes` to record explicit test evidence for the fixed behaviors.
