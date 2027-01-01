# Bug Assessment: Playlist Builder Search-Term, Sharing, and Layout Defects

- **Slug**: playlist-invidious-ui-fixes
- **Created**: 2027-01-01
- **Source**: pasted text
- **Verdict**: valid
- **Severity**: medium

## Report (verbatim or summarized)

> search button of playlist entries is search the link instead of original searched term
>
> after a search result entry is added to playlist, the original search term on it should be removed (replace search term by its url)
>
> share button should be side by side copy message button
>
> all buttons  should have icons. If screen get small enough should show icon only. On hover (and equivalent on mobile) should show button text
>
> invidious results are using half of available width
>
> player on invidious search result should open bellow thumb/description
>
> add/plus button on invidious search result should be integrated/inline with entry itself
>
> disclaimer about player in frame should be with disclaimer about invidious instances
>
> button toggle auto close tabs on add should be chip like slide with 2 positions showing clearly if its on or off
>
> "build your playlist" and "Discover with invidious" blocks should have equal width (50% of space each one)
>
> playlist entries should be on by line, separated entries with commas should not be supported

## Symptom

Eleven related behavior and layout defects in the YouTube Playlist Builder: added videos keep
their originating search term and their per-entry Search button searches the resulting URL
instead of that term; Share is not beside Copy message; results occupy only half the available
width and the inline player sits beside rather than below the result row; buttons lack icons and
responsive text/tooltips; the auto-close chip is not a two-position slide; the two main blocks are
not 50/50; and comma-separated input is still parsed. Expected: per-entry Search re-runs the
original term, adding a result replaces its term line with the video URL, Share sits beside Copy
message, all buttons have responsive icons, Invidious results and the two top-level blocks use
their full/equal widths, the inline player is below the result's thumb/description, the add
control is inline with the result, player and instance disclaimers are merged, the auto-close
control is a two-position chip slide, and entries are newline-only.

## Reproduction

1. Open `/tools/playlist-builder/` and enter an unrecognized line `lofi` so Invidious searches it.
2. Click the **+** add button on a result (`Alpha Lofi One`): `lofi` remains in `#playlist-entries`
   alongside the appended watch URL, and the new entry row's **Search** button searches
   `https://www.youtube.com/watch?v=...` rather than `lofi`.
3. Enter `dQw4w9WgXcQ,9bZkp7q19f0` on one line and observe two entries parsed from commas.
4. Generate a link/message and observe **Share** below the message block rather than beside
   **Copy message**; observe no icons on any button.
5. Select a result and observe the inline player rendered to the right of the result row
   (flex sibling) while results fill only the first of two columns in `.embedded-browser`.

## Suspected Code Paths

- `src/assets/js/playlist-builder.js:626-632` — `renderEntryList()` sets
  `aria-label` and calls `openEntrySearch(entry.raw)` with the raw (post-add URL) text; no
  per-video original search term is stored.
- `src/assets/js/playlist-builder.js:1104-1142` — `addVideoToPlaylist(video, tabQuery)`
  appends `watchUrl` to `playlistState.entriesText` without replacing the originating
  `tabQuery` line, and does not persist `tabQuery` against `video.videoId`.
- `src/tools/playlist-builder.njk:68-81` — `#copy-message` sits inside `#message .form-actions`
  while `#share-control` is a separate sibling block after `#message`.
- `src/assets/css/playlist-builder.css:1-6` — `.tool-layout` uses
  `grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr)` (not 50/50).
- `src/assets/css/playlist-builder.css:352-358` — `.embedded-browser` still declares two columns
  (`1fr` / `1.15fr`) although `.embedded-player-area` was removed in feature 008, leaving
  `.embedded-results` in the first column (~half width).
- `src/assets/css/playlist-builder.css:384-389` — `.video-result` is `display: flex` (row), so
  `.result-inline-player` appended in `src/assets/js/playlist-builder.js:840` renders beside
  the button instead of below thumb/description.
- `src/assets/js/playlist-builder.js:830-840` — `.result-add-button` is a separate flex child
  beside `.result-button`, not integrated into the result entry.
- `src/tools/playlist-builder.njk` (bottom) / `src/assets/js/playlist-builder.js:525-560`
  (`updateInlinePlayerStatus`) — `.invidious-disclaimer` and inline player warning/fallback
  are separate messages.
- `src/assets/css/playlist-builder.css:735-751` — `.chip-toggle` is a single pill with
  `aria-pressed`, not a two-position sliding switch.
- `src/assets/js/lib/youtube.js:22-25` — `splitEntries(text)` splits on `/[\r\n,]+/`, so
  commas are supported as separators.
- `src/assets/css/theme.css`, `src/assets/css/playlist-builder.css`,
  `src/assets/css/base64-tool.css` — no icon markup or responsive icon-only/tooltip styles exist.

## Root Cause Hypothesis

Most items are direct consequences of features 006/008/010/011 being implemented with legacy
layout and parsing code left in place: `addVideoToPlaylist` appended a watch URL instead of
replacing the search term and never recorded which term produced which video; `.embedded-browser`
kept a two-column grid after the separate player area was removed; `.video-result` remained a
horizontal flex container after the inline player was introduced; and `splitEntries` still splits
on commas. Confidence: high — each symptom maps to a specific line above. The icons/responsive
labels and sliding chip requirements are missing features rather than regressions.

## Proposed Remediation

**Preferred**:
1. Track `videoSearchTerms: Map<videoId, term>` populated in `addVideoToPlaylist` from `tabQuery`
   (or the originating `Invidious search term`); in `addVideoToPlaylist`, replace the matching
   search-term line in `#playlist-entries` with `watchUrl` instead of appending, and render
   `renderEntryList()`'s Search button using the stored term via `openEntrySearch(term)`.
2. Move `#share-control` into `#message .form-actions` next to `#copy-message`.
3. Add an icon system (inline SVG or icon font) to all buttons across `base.njk`,
   `playlist-builder.njk`, `base64-tool.njk`, and JS-rendered controls; add a `@media` breakpoint
   hiding `.button-label` and showing icon-only buttons with `title`/tooltip text on hover and a
   tap/focus equivalent on mobile.
4. Change `.tool-layout` to `grid-template-columns: minmax(0, 1fr) minmax(0, 1fr)` and
   `.embedded-browser` to a single column `minmax(0, 1fr)`; make `.video-result` a grid/flex
   column with the result row (thumb/description + inline **+**) on top and
   `.result-inline-player` spanning full width below; integrate **+** into `.result-button` row.
5. Merge player-in-frame fallback wording into `.invidious-disclaimer` at the bottom of the
   Invidious block (remove duplicate inline warning/status text or link to the shared disclaimer).
6. Rebuild `.chip-toggle` as a two-position sliding switch (track + thumb, `role="switch"` or
   `aria-pressed` with distinct on/off visual and text).
7. Change `splitEntries` to split only on `/[\r\n]+/` and update help text and tests accordingly.

**Alternatives**:
- Store search terms per draft in `playlist-state.js` instead of a separate map — better
  encapsulation but wider change across state derivation.
- Use an icon library dependency — rejected by constitution I (no unnecessary runtime deps);
  inline SVG sprites are preferred.

**Files likely to change**:
- `src/assets/js/playlist-builder.js`, `src/assets/js/lib/youtube.js`
- `src/tools/playlist-builder.njk`, `src/_includes/layouts/base.njk`, `src/tools/base64-tool.njk`
- `src/assets/css/playlist-builder.css`, `src/assets/css/theme.css`, `src/assets/css/base64-tool.css`
- `src/assets/i18n/playlist-builder.{en,pt,es}.json`, `site.{en,pt,es}.json`
- `tests/unit/youtube.test.mjs`, `tests/e2e/playlist-builder.spec.js`,
  `tests/e2e/invidious-browser.spec.js`, `tests/e2e/catalog.spec.js`, `tests/e2e/i18n.spec.js`

**Tests to add or update**:
- Unit: `splitEntries` no longer splits on commas; newline-only parsing.
- E2E: adding a result replaces the search term line with the video URL; the entry's Search
  button re-searches the original term; Share is adjacent to Copy message; 50/50 block widths
  and full-width results; inline player below thumb/description; comma input treated as a single
  unrecognized term; icon-only responsive buttons with hover/focus labels; two-position chip toggle.

## Risks & Considerations

- Replacing a search-term line with a URL changes `derivedSearchTerms()`, which triggers
  `runTermSearches` and can auto-close or rebuild tabs; must coordinate with auto-close and
  `lastSyncedTermsSignature` to avoid stale/duplicate searches.
- Icon-only buttons require accessible names (`aria-label`) and localized tooltips to preserve
  WCAG 2.1 AA and i18n (`en`, `pt`, `es`).
- Changing `splitEntries` affects unit tests and help text across all locales.
- Layout changes at narrow widths must keep no horizontal scrolling from 360–1920 px.

## Open Questions

- [NEEDS CLARIFICATION: Which icon style/source should be used (inline SVG set vs. Unicode/emoji)?]
- [NEEDS CLARIFICATION: On touch devices, should the button label appear on tap/focus, on a long press, or via a dedicated tooltip?]
- [NEEDS CLARIFICATION: When the same video is added from two different search terms, which term should its entry Search button use?]
