# UI Contract: Webtools Catalog and YouTube Playlist Builder

**Feature**: `specs/001-webtools-youtube-playlist`  
**Date**: 2026-12-31

This contract describes user-visible pages, routes, controls, states, and accessible names that implementation and tests must preserve.

## 1. Routes and Pages

| Route (project-relative) | Page | Requirements |
|--------------------------|------|--------------|
| `/` | Catalog home page | Lists every entry from `src/_data/tools.json` with name, description, and link to its dedicated page; uses shared base layout/theme |
| `/tools/playlist-builder/` | YouTube Playlist Builder tool page | Dedicated static page; uses shared base layout/theme; contains manual playlist form and embedded Invidious mode |
| Shared assets | `/assets/css/*`, `/assets/js/*` | Referenced through Eleventy's `url` filter so they resolve under the GitHub Pages base path |

- All internal links must be generated through the Eleventy `url` filter or be relative-safe, so the site works at `/` locally and under the GitHub Pages project base path (e.g., `/webtools/`).
- Every page includes the shared site name/tagline and navigation back to the catalog home.
- Adding a tool requires only a new tool page using the base layout plus a new `tools.json` entry; home page and shared layout must not need edits.
- HTML uses semantic landmarks (`header`, `nav`, `main`, `footer`), one `h1` per page, visible labels, and a skip-to-content link.

## 2. Catalog Home Page Contract

- Renders one catalog card/list item per `tools.json` entry in configured order.
- Each catalog item exposes:
  - Tool **name** as link text (or linked heading) to the tool's dedicated page.
  - Tool **description** as visible text.
  - Accessible link name includes the tool name.
- Empty catalog state (if `tools.json` is empty): a clear message that no tools are available yet.
- No JavaScript is required for catalog navigation.

## 3. Playlist Builder — Manual Form Contract

### Controls

| Control | Accessible name / label | Type / behavior |
|---------|-------------------------|-----------------|
| Playlist title | `Playlist title` | Text input; required; preserves entered text |
| Video entries | `YouTube links or video IDs` | Multiline textarea; help text explains one per line or comma-separated, accepted link forms and bare IDs |
| Submit | `Generate playlist` | Submits/derives the playlist; shows validation errors when blocked; moves focus/attention to result or error summary |
| Result link | `Generated playlist link` | Read-only input or link display of current valid playlist URL; empty/not rendered when blocked |
| Copy action | `Copy playlist link` | Visible when a valid playlist link exists; copies URL to clipboard; announces success/failure via status message |
| Open action | `Open on YouTube` | Link to current playlist URL; opens in new tab with `target="_blank"` and `rel="noopener noreferrer"`; hidden/disabled when no valid link |
| Clear/reset (optional, if present) | `Clear playlist` | Clears title and entries, resets result/errors; accessible name must match visible label |

### Behavior and States

- **Initial**: title and entries empty; no blocking error shown; result area shows neutral guidance (e.g., "Enter a title and at least one video to generate a playlist link").
- **Editing/valid**: whenever title is non-empty and at least one valid video exists and URL <= 2048 characters, the result link is derived and updated immediately (no page reload). Copy/open actions enabled.
- **Invalid entries with valid videos**: invalid entries are listed in an error/warning summary with their raw text and a reason; valid videos are still included in order; playlist link remains available. Duplicate entries are listed or summarized as ignored (first occurrence kept).
- **Blocked — empty/whitespace title**: visible message such as "Enter a playlist title"; no playlist link produced; copy/open unavailable.
- **Blocked — no valid videos**: visible message such as "Add at least one valid YouTube link or video ID"; no playlist link produced.
- **Blocked — URL too long**: visible message explaining the playlist link exceeds the supported length; no link or copy/open action; entered title/list retained so the user can shorten.
- **Copy feedback**: visible/announced confirmation (e.g., "Playlist link copied") or failure message (e.g., "Could not copy automatically; select and copy the link manually"); status uses an ARIA live region.
- **Keyboard**: all controls reachable in logical tab order; submit works from form controls; error summary/status announced to assistive technologies.

### Accepted Input Forms (UI-level)

- One or more entries separated by newlines or commas.
- Supported: `youtube.com/watch?v=<id>`, `youtu.be/<id>`, `/shorts/<id>`, `/embed/<id>`, `/live/<id>`, `/v/<id>` across supported YouTube domains (including `m.`, `music.`, `www.`, `youtube-nocookie.com`), with extra query params/fragments ignored.
- Bare 11-character video IDs (`A-Z a-z 0-9 _ -`) accepted.
- Invalid/unsupported entries (e.g., non-YouTube URLs, playlist-only URLs, malformed IDs) are excluded and explained.
- Duplicate video IDs (in any link form) are included once at first occurrence.

## 4. Playlist Builder — Embedded Invidious Mode Contract

### Controls

| Control | Accessible name / label | Behavior |
|---------|-------------------------|----------|
| Toggle/open | `Browse YouTube (Invidious)` (or visible toggle label consistent with `aria-expanded`) | Opens/closes embedded Invidious section; opening triggers instance list load if needed; closing preserves state |
| Invidious host selector | `Invidious instance` | Select list populated from official public HTTPS instances; shows active host; changing host switches embedded mode |
| Instances status/retry | `Retry loading instances` (error state) | Retries official instances list fetch; error message visible and announced |
| Search query | `Search videos` | Text input for search terms |
| Search submit | `Search` | Fetches search results from selected instance; empty query shows validation message; disabled while loading or no host |
| Browse trending | `Browse trending` | Fetches trending videos from selected instance; disabled while loading or no host |
| Results list | `Video results` | List of selectable results; each item shows title (and author when available); selecting loads the video in the player and marks it current; results loading/empty/error states are visible |
| Results retry | `Retry search` (or retry for last browse mode) | Retries last search/trending request after an error |
| Player frame | `Embedded Invidious player` (iframe title) | Displays `{selectedHost}/embed/{videoId}` when a video is selected; placeholder before selection; never loads arbitrary user URLs |
| Current video label | Accessible text showing current video title or "No video selected" | Updates when result is selected; helps confirm what "Add current video" targets |
| Add current video | `Add current video to playlist` | Appends current video to entries/playlist; disabled or reports message when no video selected/duplicate; updates playlist link immediately |
| Player fallback | `Open current video on YouTube` | External link to `https://www.youtube.com/watch?v=<currentVideoId>` with `target="_blank"` and `rel="noopener noreferrer"`; shown when a video is selected |
| Player warning/fallback | Visible fallback note/actions near player | Explains that the player may not load on some instances and offers choosing another instance or opening YouTube externally |

### Embedded Mode States and Rules

1. **Closed**: embedded controls/player hidden/collapsed; playlist title, entries, generated link stay unaffected.
2. **Opening**: panel visible; if instances not loaded, show `Loading instances…`; fetch official list; on success populate selector and choose default; on failure show error + retry and keep manual form usable.
3. **Host selector loaded**: options reflect all eligible public HTTPS instances from the official list; active host selected; options/notes indicate unavailable or API/CORS-disabled hosts where metadata is known.
4. **Idle (no results request yet)**: show guidance ("Search for videos or browse trending using the selected Invidious instance").
5. **Searching/browsing loading**: visible loading status; controls indicate busy; stale results not shown as current host results; in-flight request can be superseded/cancelled on host change.
6. **Results ready**: results list shows videos; selecting an item sets current video, loads iframe with `{host}/embed/{videoId}`, updates current video label, enables add action.
7. **Empty results**: visible "No videos found" message.
8. **Error results**: visible error message with retry action; previous current video/player cleared or marked unavailable; manual form remains usable.
9. **Video selected / player**: iframe title provided; current video tracked by tool; add action appends `https://www.youtube.com/watch?v=<id>` to playlist entries and recomputes link; if duplicate, no append and message shown.
10. **Host switch**: cancels pending requests; updates selected host; clears results, current video, and player to idle; preserves playlist title, entries, generated link, and search input if desired; prompts user to search/browse again.
11. **Close/reopen**: preserves selected host, search text, results, current video, and playlist state (session only).
12. **No video selected**: pressing add produces a clear explanation and no playlist change.
13. **Reload**: all state resets.

### Data/Text Safety

- All titles, authors, host names, error messages, and user entries rendered with text APIs (`textContent`), never raw `innerHTML`.
- Host URLs used for API/iframe must originate from the fetched official list and use `https:`; video IDs validated by the 11-character pattern before embedding.

## 5. Responsive and Accessibility Contract

- Layout usable from 360 px to 1920 px viewport width without horizontal page scrolling.
- Visible focus indicators; all interactive controls reachable and operable by keyboard.
- Form fields and selector have programmatically associated labels; help text linked via `aria-describedby`.
- Validation/error/status updates appear in ARIA live regions (or equivalent alert status) and are programmatically associated with relevant fields.
- Text contrast meets WCAG 2.1 AA for normal and large text; thumbnails/results have text alternatives or accessible names.
- Motion/animation minimal and respects reduced-motion preferences if any added.

## 6. Error/Status Message Categories

Tests should assert user-visible categories rather than exact punctuation; stable phrases/examples:

- Title missing → `Enter a playlist title.`
- No valid videos → `Add at least one valid YouTube link or video ID.`
- Invalid entry reasons → e.g., `Not a recognized YouTube link or video ID`, `Playlist URLs without a video are not supported`
- Duplicate entry → e.g., `Added once; duplicates ignored`
- URL too long → `The playlist link is too long. Remove some videos or shorten the title.`
- Copied → `Playlist link copied.`
- Instances loading → `Loading Invidious instances…`
- Instances error → `Could not load the public Invidious instances list.` + Retry
- Search loading → `Searching…` / `Loading trending videos…`
- Search empty → `No videos found.`
- Search error → `Could not load videos from this Invidious instance.` + Retry
- No current video → `Select a video first.`
- Add success → `Video added to playlist.`
- Add duplicate → `That video is already in the playlist.`
- Host switched → `Switched Invidious instance. Search or browse to pick a video.`
