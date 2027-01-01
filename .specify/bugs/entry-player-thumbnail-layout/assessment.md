# Bug Assessment: Playlist Entry Player and Thumbnail Layout

- **Slug**: entry-player-thumbnail-layout
- **Created**: 2027-01-01
- **Source**: pasted text
- **Verdict**: valid
- **Severity**: medium

## Report (verbatim or summarized)

> youtube video player for playlist entries should bi inlined inside entry component/box, bellow text and buttons. Should show thumbnails on left of text

## Symptom

The YouTube embed player for a playlist entry renders in a single shared container below the
entire entry list rather than inside the selected entry's box below its text and buttons, and
entry rows show no thumbnail on the left of the text. Expected: each entry box shows a thumbnail
to the left of its label, and pressing Play opens the embedded video inside that entry's box
below the text and button row.

## Reproduction

1. Open `/tools/playlist-builder/` and enter two valid YouTube entries (e.g. two video IDs).
2. Observe each `.entry-item` box: only the text label and Remove/Search/Play buttons appear;
   no thumbnail is shown to the left of the text.
3. Click **Play** on the second entry: `#entry-player-wrap` becomes visible below the whole
   `#entry-list` (outside both entry boxes), not inside the second entry's box.

## Suspected Code Paths

- `src/tools/playlist-builder.njk:29-32` — `#entry-player-wrap` / `#entry-player` are declared
  as a sibling *after* `<ul id="entry-list">`, so the player can never be inside an entry box.
- `src/assets/js/playlist-builder.js:568-588` — `stopInlinePlayback()` and `playEntryVideo()`
  mutate that single shared `#entry-player-wrap`/`#entry-player` instead of rendering a player
  into the active `<li class="entry-item">`.
- `src/assets/js/playlist-builder.js:603-644` — `renderEntryList()` builds each entry row with
  only `.entry-item-label` and the Remove/Search/Play buttons; no `<img>` thumbnail is created.
- `src/assets/css/playlist-builder.css:641-676` — `.entry-item` is a single horizontal flex row
  (`display: flex; align-items: center`) with `.entry-player-wrap` styled as a separate block;
  there is no thumbnail column or nested player/row layout.

## Root Cause Hypothesis

Feature 006 implemented the inline entry player as one global container below the list and
rendered entry rows as flat label+buttons flex items; no thumbnail was ever wired into
`renderEntryList()`. Confidence: high — the markup, JS, and CSS all place the player outside
`.entry-item` and contain no thumbnail element. (This is distinct from
`playlist-invidious-ui-fixes`, which concerns the Invidious result player and top-level layout.)

## Proposed Remediation

**Preferred**: Remove the global `#entry-player-wrap`/`#entry-player` from
`src/tools/playlist-builder.njk`. In `renderEntryList()`, render each `<li class="entry-item">`
as a two-part box: a top row with `<img class="entry-item-thumb">` on the left (thumbnail source
per Open Questions), the `.entry-item-label` and Remove/Search/Play buttons on the right, and —
only when `inlinePlayback.videoId === entry.videoId` — a nested `.entry-item-player` containing
the `https://www.youtube.com/embed/<videoId>?autoplay=1` iframe below that row. In
`playEntryVideo()`/`stopInlinePlayback()`, toggle `inlinePlayback.videoId` and call
`renderEntryList()` so the iframe is created/destroyed inside the active entry box (clearing
`src` on Stop/Remove automatically). Update `.entry-item` CSS to a grid/flex-column layout with
a left thumbnail column and full-width nested player row, keeping responsive no-scroll behavior
from 360–1920 px and accessible `alt=""` (decorative thumbnail) plus labelled iframe title.

**Alternatives**:
- Keep a single shared iframe and move it into the active `<li>` DOM node on Play — avoids
  recreating the iframe but requires careful reparenting and cleanup on re-render.
- Use CSS `order`/grid placement on the existing global player — still leaves it outside the
  entry box, so it does not satisfy the report.

**Files likely to change**:
- `src/tools/playlist-builder.njk`
- `src/assets/js/playlist-builder.js`
- `src/assets/css/playlist-builder.css`
- `tests/e2e/playlist-builder.spec.js`

**Tests to add or update**:
- Update the existing per-entry Play/Stop E2E test to assert the iframe is a descendant of the
  active `.entry-item`, positioned below its text and buttons, and absent from other entry items.
- Add assertions that each `.entry-item` renders a thumbnail `<img>` to the left of the label,
  and that Stop/Remove clears the iframe and stops playback.

## Risks & Considerations

- Thumbnail loading adds third-party image requests (`i.ytimg.com` or Invidious-hosted), which
  must respect privacy expectations and `referrerPolicy="no-referrer"`.
- Recreating the iframe on every `renderEntryList()` call (e.g. while typing in another field)
  would restart playback; only re-render player state when `inlinePlayback.videoId` changes or
  preserve the existing iframe node within the active entry.
- Responsive layout at 360 px must keep thumbnail, text, and buttons usable with no horizontal
  scroll; dark theme contrast and WCAG 2.1 AA remain required.

## Open Questions

- [NEEDS CLARIFICATION: Which thumbnail source should be used — static `https://i.ytimg.com/vi/<videoId>/mqdefault.jpg`, or a cached Invidious `thumbnail` from search results when available?]
- [NEEDS CLARIFICATION: Should the thumbnail itself act as the Play button, or remain decorative beside the separate Play/Stop button?]
