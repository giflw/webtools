# Bug Fix: Playlist UI Behavior and Button Label Fixes

- **Slug**: playlist-ui-behavior-fixes
- **Date**: 2027-01-01
- **Assessment**: `.specify/bugs/playlist-ui-behavior-fixes/assessment.md`

## Changes Made

- `src/assets/js/playlist-builder.js`: `openEntrySearch()` now scrolls the Invidious results panel into view after selecting/creating a result tab.
- `src/assets/js/playlist-builder.js`: `runBrowse()` now supports guarded auto-switch to the next available Invidious instance when an automatic search fails; switched host is selected in the combo and the request is retried (with tried-host loop protection).
- `src/assets/js/playlist-builder.js`: replaced the entry Remove icon with a recycle-bin/trash SVG.
- `src/tools/playlist-builder.njk`: added `label-always` to Clear playlist and Copy message buttons; added short-label markup (`button-label-short` / `data-i18n-short`) for Copy playlist link and Open on YouTube.
- `src/assets/css/theme.css`: added `label-always` override (keeps labels visible on small screens) and `label-short` responsive rules (shows compact label on small screens).
- `src/assets/js/lib/i18n.js`: added `data-i18n-short` translation handling for `.button-label-short`.
- `src/assets/i18n/playlist-builder.{en,pt,es}.json`: added `result.copyShort` and `result.openShort` strings.
- `tests/e2e/invidious-browser.spec.js`: updated the "boom" error case to match the new auto-switch-to-next-instance behavior.

## Verification

- `npm run test:unit` — pass (47 tests)
- `npx playwright test --reporter=line` — pass (42 passed)

## Deviations from Assessment

- Auto-switch is applied to automatic term-search runs (guarded by tried-host tracking). Manual retry flows remain manual to avoid surprising host changes during explicit retries.
- "Problematic instance" is interpreted as a failed search/trending request (network/HTTP/timeout/invalid response path surfaced by `runBrowse`); embed playback failures are not auto-switched.

## Follow-ups

- Manual smoke test: entry Search scrolls to results; small-screen label behavior for Clear/Copy message/Copy link/Open; instance auto-switch on real failing instance.
- Consider marking failed instances in the selector after repeated failures.
- Run `/speckit.bug.test slug=playlist-ui-behavior-fixes` for formal verification record.
