# Bug Fix: Playlist Entry Player and Thumbnail Layout

- **Slug**: entry-player-thumbnail-layout
- **Date**: 2027-01-01
- **Assessment**: `.specify/bugs/entry-player-thumbnail-layout/assessment.md`

## Changes Made

- `src/tools/playlist-builder.njk`: removed the global `#entry-player-wrap` / `#entry-player` block that sat below the entry list.
- `src/assets/js/playlist-builder.js`: replaced the shared global player with per-entry playback state (`inlinePlayback.videoId/frame`); `renderEntryList()` now renders each entry as a row containing a left thumbnail (`https://i.ytimg.com/vi/<id>/mqdefault.jpg`), label, and actions, and appends the playing iframe inside the active entry box below that row. Play/Stop toggles recreate/clear the frame and re-render; the existing frame element is reattached when the same entry remains active.
- `src/assets/css/playlist-builder.css`: changed `.entry-item` to a column card layout with `.entry-row` (thumbnail left of text/actions), `.entry-thumb`, `.entry-actions`, and `.entry-player-slot/.entry-player-frame` styles; removed the old global `.entry-player-wrap` styles.
- `tests/e2e/playlist-builder.spec.js`: updated the per-entry Play/Stop/Remove E2E to assert thumbnails render left of text and the YouTube iframe is inlined inside the active entry box (and absent from other entries/global wrap).

## Verification

- `npm run test:unit` — pass (47 tests)
- `npx playwright test tests/e2e/playlist-builder.spec.js --reporter=line` — pass (7 passed)
- `npx playwright test --reporter=line` — pass (42 passed)

## Deviations from Assessment

- Used the static YouTube thumbnail URL (`i.ytimg.com/vi/<id>/mqdefault.jpg`) for all valid entries (simple, no extra dependency). A cached Invidious thumbnail can be layered later if desired.
- Kept the existing Play/Stop button as the control; the thumbnail is decorative (`alt=""`) rather than a play trigger.

## Follow-ups

- Consider using an Invidious-provided thumbnail when available for privacy consistency with the selected instance.
- Manual smoke at 360px/desktop to confirm thumbnail + action wrapping.
