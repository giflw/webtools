# Data Model: Live Playlist Generation and Automatic Invidious Discovery

**Feature**: `specs/005-live-playlist-invidious`
**Date**: 2027-01-01

This feature modifies the client-side state of the YouTube Playlist Builder; no new server or
persisted entities are introduced.

## 1. Playlist draft (derived live)

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `title` | string | yes | Non-empty after trimming to produce a playlist link |
| `entriesText` | string | yes | One entry or search term per line (existing comma splitting for recognized entries retained) |
| `validVideoIds` | `string[]` | yes | Recognized YouTube IDs in first-occurrence order, deduplicated |
| `invalidEntries` | object[] | yes | Lines that are neither recognized YouTube links nor IDs; each carries `raw` and `reason` |
| `duplicateEntries` | object[] | yes | Repeated recognized videos ignored for the playlist |
| `playlistUrl` | string | no | Derived live from title and `validVideoIds`; absent when validation blocks it or URL exceeds length limit |
| `validationErrors` | `string[]` | yes | Shown live; title required, no valid videos, and URL length guard |

**Derivation rules**:
- Recomputed on every title or entries change; no explicit generate action.
- `invalidEntries` raw strings are the source of Invidious search terms (one line = one term).
- Blank/whitespace-only lines are excluded from both entries and search terms.

## 2. Invidious search term

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `query` | string | yes | Trimmed raw text of one unrecognized line |
| `results` | object[] | yes | Normalized Invidious video results for this term |
| `resultsStatus` | `"idle"` \| `"loading"` \| `"ready"` \| `"empty"` \| `"error"` | yes | Current search state for the term |
| `resultsError` | string | no | Error message when the term's search fails, with retry |

**Derivation rules**:
- Terms are rebuilt from `PlaylistDraft.invalidEntries` when the input changes, with a short
  debounce; in-flight requests for superseded terms are aborted.
- Each term is searched separately against the selected public Invidious instance.
- Results are shown for manual selection/addition; no result is added automatically.

## 3. Invidious discovery view (always open)

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `open` | boolean | yes | Always `true`; no manual toggle control |
| `instances` | object[] | yes | Public HTTPS instances from the official list, loaded automatically on page open |
| `selectedHost` | string | no | Active instance URI; searches run once a host is available |
| `searchTabs` | object[] | yes | One tab per `Invidious search term`, each with its own results/status |
| `currentVideo` | object | no | Video selected manually in the embedded player |

**State transitions**:
(page open) → load official instances automatically → (selected host) → each unrecognized line
triggers a per-term search → visitor selects a result → add to playlist → live `playlistUrl`
update.
(instance list/search failure) → visible error with retry; live playlist generation from
recognized entries remains functional.
