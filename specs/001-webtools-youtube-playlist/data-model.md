# Data Model: Webtools Catalog and YouTube Playlist Builder

**Feature**: `specs/001-webtools-youtube-playlist`  
**Date**: 2026-12-31

This feature is a static site with client-side state. There are no database entities and no persistent user data. The models below describe build-time site data, in-memory browser state, and third-party data normalized by the client.

## 1. Build-Time Data

### Tool (catalog entry)

Registered in `src/_data/tools.json`; rendered on the home page and used by the project's page navigation.

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `id` | string | yes | Unique slug, `^[a-z0-9-]+$` (e.g., `playlist-builder`) |
| `name` | string | yes | Non-empty display name (e.g., `YouTube Playlist Builder`) |
| `description` | string | yes | Non-empty one- or two-sentence description shown on the catalog card |
| `url` | string | yes | Site-relative path to the tool's dedicated page (e.g., `/tools/playlist-builder/`); must match a built page |
| `status` | string | no | Optional badge; default `available` (future tools could use other values) |

**Relationships**: A `Tool` has exactly one dedicated static page. The home page lists zero or more `Tool` entries. Adding a new tool means creating its page and adding one `Tool` entry, without changing the shared layout/theme.

### SiteConfig / Theme

Global site identity and theme configuration in `src/_data/site.json`.

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `name` | string | yes | Site name shown in header and page titles |
| `description` | string | yes | Site tagline/meta description |
| `theme.background` | CSS color | yes | Page background token |
| `theme.surface` | CSS color | yes | Card/panel background token |
| `theme.text` | CSS color | yes | Primary text token; WCAG 2.1 AA contrast against background/surface |
| `theme.muted` | CSS color | yes | Secondary text token; WCAG 2.1 AA contrast for used text sizes |
| `theme.accent` | CSS color | yes | Accent/link/button token with accessible contrast for its text use |
| `theme.accentText` | CSS color | yes | Text color on accent backgrounds |
| `theme.border` | CSS color | yes | Border/divider token |
| `theme.fontFamily` | string | yes | System/fallback font stack |
| `theme.dark.background` | CSS color | yes | Dark-mode page background token; applied in `@media (prefers-color-scheme: dark)` |
| `theme.dark.surface` | CSS color | yes | Dark-mode card/panel background token; applied in `@media (prefers-color-scheme: dark)` |
| `theme.dark.text` | CSS color | yes | Dark-mode primary text token; WCAG 2.1 AA contrast against background/surface |
| `theme.dark.muted` | CSS color | yes | Dark-mode secondary text token; WCAG 2.1 AA contrast for used text sizes |
| `theme.dark.accent` | CSS color | yes | Dark-mode accent/link/button token with accessible contrast for its text use |
| `theme.dark.accentText` | CSS color | yes | Text color on dark accent backgrounds |
| `theme.dark.border` | CSS color | yes | Dark-mode border/divider token |

The base layout emits these theme values as CSS custom properties so every page shares the same visual identity. Theme changes only require editing this file. Dark tokens are applied via a `@media (prefers-color-scheme: dark)` block in `src/assets/css/theme.css`; hardcoded light-only colors in tool stylesheets need matching dark overrides.

## 2. Client-Side Playlist State

### VideoEntry

One parsed or selected entry.

| Field | Type | Description / Rules |
|-------|------|---------------------|
| `raw` | string | Original entry text (trimmed) or the YouTube watch URL appended from embedded mode |
| `videoId` | string \| null | Normalized 11-character YouTube video ID when valid; `null` when invalid |
| `status` | `"valid"` \| `"duplicate"` \| `"invalid"` | `valid` if recognized; `duplicate` if its ID appeared earlier; `invalid` if unrecognized |
| `reason` | string \| null | Human-readable reason for `invalid` entries (e.g., unsupported host, malformed ID, playlist-only URL) |
| `source` | `"manual"` \| `"embedded"` | Where the entry originated |

**Validation rules**:
- Input field is split on newlines and commas; empty trimmed segments are ignored.
- Bare IDs must match `^[A-Za-z0-9_-]{11}$`.
- URL forms accepted: `watch?v=`, `youtu.be/`, `shorts/`, `embed/`, `live/`, `v/` on supported YouTube domains (case-insensitive), ignoring extra query parameters/fragments.
- Invalid entries are reported and excluded; duplicates are excluded from the playlist while keeping the first occurrence position.
- Video entries are ordered by first occurrence in the input/embed sequence.

### PlaylistDraft

The single in-memory playlist being built on the playlist builder page.

| Field | Type | Description / Rules |
|-------|------|---------------------|
| `title` | string | Raw title input value |
| `entriesText` | string | Raw textarea content; remains the editable source of truth for manual entries |
| `entries` | `VideoEntry[]` | Parsed entries derived from `entriesText` in order |
| `validVideoIds` | `string[]` | Ordered, deduplicated IDs with `status === "valid"`, derived from `entries` |
| `invalidEntries` | `VideoEntry[]` | Entries with `status === "invalid"`, derived from `entries` |
| `duplicateEntries` | `VideoEntry[]` | Entries with `status === "duplicate"`, derived from `entries` |
| `playlistUrl` | `string` \| null | Derived YouTube playlist URL; `null` when invalid/blocked |
| `validationErrors` | `string[]` | User-facing blocking reasons (empty/whitespace title, no valid videos, URL too long) |
| `hasAttemptedGenerate` | boolean | Whether the user has submitted the form or added from embedded mode, controlling error visibility |

**Derivation rules**:
- `title.trim()` must be non-empty for a playlist to exist; the encoded title preserves all characters of the trimmed title.
- At least one `validVideoIds` entry is required.
- `playlistUrl = "https://www.youtube.com/watch_videos?video_ids=" + validVideoIds.join(",") + "&title=" + encodeURIComponent(title.trim())`.
- If the encoded URL length exceeds 2048 characters, `playlistUrl` is `null` and a length error is added.
- The playlist URL is recomputed whenever `entriesText` or `title` changes, or when embedded mode appends an entry, so it always reflects the current state (FR-012).
- No persistence across reloads; all state resets.

### Message

The message shown on the tool page and offered for copying.

| Field | Type | Description / Rules |
|-------|------|---------------------|
| `searchTerms` | `string[]` | Non-empty trimmed lines from the search textarea (`parseSearchTerms`) |
| `parts` | `string[]` | Search terms, followed by the current playlist link when present (the link is the final part and is separated from the last term by a blank line) |
| `text` | `string` | Search terms joined with `\n`, then a blank line and the playlist link when present |

**Derivation rules**:
- Search terms come from `parseSearchTerms(searchInput.value)`.
- The playlist link is the current `playlistUrl` (draft) or the generated link input value.
- The message is recomputed whenever the search input changes or the playlist link changes.
- The message places each search term on its own line (terms joined with `\n`) and separates the playlist link from the last term by a blank line.
- The message block is hidden when the message text is empty.

### State Transitions (playlist form)

```
initial
  └─ user edits title/entries or adds from embedded mode
       ├─ title valid + >=1 valid video + URL <= 2048 → ready (playlistUrl shown; copy/open enabled)
       ├─ invalid entries present + valid videos remain → ready-with-warnings (invalid entries listed)
       └─ title missing/empty OR no valid videos OR URL too long → blocked (validation message; no link)
```

- "Generate playlist" triggers the same derivation, shows blocking errors if any, and moves focus/attention to the result or error summary.
- Copy copies the current `playlistUrl` to the clipboard and announces success/failure.
- "Open on YouTube" opens `playlistUrl` in a new tab with `noopener noreferrer`.

## 3. Embedded Invidious State

### InvidiousInstance

Normalized from one entry of the official public instances list.

| Field | Type | Description / Rules |
|-------|------|---------------------|
| `host` | string | Hostname/display key from the official list |
| `uri` | string | Validated `https:` base URL, no trailing slash |
| `apiSupported` | `true` \| `false` \| `null` | From official metadata `api`; `null` when unknown |
| `corsSupported` | `true` \| `false` \| `null` | From official metadata `cors`; `null` when unknown |
| `down` | `true` \| `false` \| `null` | From `monitor.down`; `null` when unknown |

**Rules**:
- Only entries whose metadata `type === "https"` and whose `uri` parses as an `https:` URL are included.
- Deduplicate by hostname; preserve official list order (or sort healthy/API-supported first while keeping stable order within groups).
- Do not fabricate hosts if the list request fails or returns no eligible entries.

### EmbeddedInvidiousView

In-memory state for the embedded browsing panel.

| Field | Type | Description / Rules |
|-------|------|---------------------|
| `open` | boolean | Whether embedded mode panel is visible |
| `instancesStatus` | `"idle"` \| `"loading"` \| `"ready"` \| `"error"` | Official list request state |
| `instancesError` | string \| null | User-facing error message when `instancesStatus === "error"` |
| `instances` | `InvidiousInstance[]` | Loaded public HTTPS instances |
| `selectedHost` | string \| null | Selected instance URI/host; preserved while page session lives |
| `searchQuery` | string | Current search input |
| `browseMode` | `"idle"` \| `"search"` \| `"trending"` | Last requested browse mode for retry |
| `resultsStatus` | `"idle"` \| `"loading"` \| `"ready"` \| `"empty"` \| `"error"` | Search/trending request state |
| `resultsError` | string \| null | User-facing error message for results request |
| `results` | `SearchResult[]` | Normalized video results for the selected host |
| `currentVideo` | `CurrentVideo` \| null | Video selected from results, loaded in the player |
| `playerStatus` | `"idle"` \| `"loading"` \| `"ready"` \| `"warning"` | Iframe/player state; `warning` shows fallback guidance |

### SearchResult / CurrentVideo

| Field | Type | Description |
|-------|------|-------------|
| `videoId` | string | Validated 11-character YouTube ID |
| `title` | string | Video title from the instance API (rendered as text) |
| `author` | string | Channel/author name when provided (fallback: empty) |
| `thumbnail` | string \| null | Instance-provided thumbnail URL, validated to be `http(s)` or same-host absolute/relative; otherwise fallback placeholder |

**Embedded flow rules**:
- Opening embedded mode triggers the official list fetch if it has not already been loaded; loading state is shown; failure offers retry.
- Search requires a non-empty trimmed query; results request uses the selected host with a 5s timeout.
- "Browse trending" requests `/api/v1/trending?type=video` for the selected host.
- Selecting a result sets `currentVideo`, sets `playerStatus = "loading"`, and sets the iframe `src` to `{selectedHost}/embed/{videoId}` (never arbitrary user input).
- "Add current video" behavior:
  - No `currentVideo` → no change; show reason "Select a video first".
  - ID already present in `entries` (valid/duplicate) → no change; show "already in playlist" message.
  - Otherwise append `https://www.youtube.com/watch?v={videoId}` on a new line to `entriesText`, set entry source to embedded, recompute playlist state, and show confirmation.
- Switching host cancels pending requests, clears results/currentVideo/player to idle, keeps playlist state, and updates the selector.
- Closing/reopening embedded mode preserves `selectedHost`, search text, results, and `currentVideo`; no page reload required. Page reload resets all state.

## 4. Validation Rules Summary

| Rule | Application |
|------|-------------|
| Non-empty title (after trim) | Playlist generation blocked with visible error |
| At least one valid video | Playlist generation blocked with visible error |
| Entry syntax / host / path validation | Per-entry invalid reason; invalid entries excluded |
| Dedupe by video ID, first occurrence wins | Applied to playlist URL and duplicate messages |
| Generated URL <= 2048 characters | Blocked with explanation; inputs retained |
| Invidious list entries must be `https` | Non-HTTPS/official non-web entries excluded |
| Host switch clears stale results/video | Prevents attributing old-host state to new host |
| No persistence or analytics | All playlist and embedded state in memory only |

## 5. External Data Shapes (Reference)

- **Official instances list**: JSON array of `[host, metadata]`; relevant metadata fields: `uri`, `type`, `api`, `cors`, `monitor.down`.
- **Invidious search/trending**: JSON array of result objects; video items have `type: "video"`, `videoId`, `title`, `author`, optional `authorId`, `videoThumbnails`, `lengthSeconds`, `viewCountText`, `publishedText`. Non-video items are filtered out; items without a valid 11-character `videoId` are ignored.
- **No server-side entities**: there is no user account, playlist storage, or database.
