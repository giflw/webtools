# External Services Contract: Webtools Catalog and YouTube Playlist Builder

**Feature**: `specs/001-webtools-youtube-playlist`  
**Date**: 2026-12-31

All calls are made directly from the visitor's browser. No backend, proxy, API key, or secret is used. Third-party behavior may change; failures must produce the UI fallback states in `ui-contract.md`.

## 1. Invidious Official Public Instances List

- **Endpoint**: `GET https://api.invidious.io/instances.json?sort_by=type,users`
- **Method**: browser `fetch` (GET, no credentials required).
- **CORS**: endpoint returns `Access-Control-Allow-Origin: *` (verified 2026-12-31).
- **Response shape** (JSON array):

```json
[
  [
    "host.example",
    {
      "uri": "https://host.example",
      "type": "https",
      "api": true,
      "cors": true,
      "monitor": { "down": false }
    }
  ]
]
```

- **Client normalization rules**:
  - Accept only entries whose metadata is an object, `type === "https"`, and `uri` parses as an `https:` URL.
  - Deduplicate by normalized hostname; ignore malformed entries.
  - Map to `{ host, uri (no trailing slash), apiSupported, corsSupported, down }`; absent fields map to `null` (unknown), not false.
  - Preserve a stable ordering; default host prefers non-down HTTPS instances where `apiSupported !== false` and `corsSupported !== false`, then other non-down HTTPS instances, then any HTTPS instance.
- **Timeout**: 10 seconds via `AbortController`.
- **Failure handling**: show error + Retry in host selector area; keep manual playlist form usable; do not fabricate hosts. Empty/invalid filtered list is treated as an error state.
- **Session caching**: keep loaded list and selected host in memory while the page session lives; refetch on page reload or explicit retry after failure.

## 2. Invidious Search API

- **URL**: `https://<selected-host>/api/v1/search?q=<encodeURIComponent(query)>&type=video`
- **Response**: JSON array of items. Use items where `type === "video"` (or equivalent video result with valid `videoId`), with fields:
  - `videoId`: 11-character `[A-Za-z0-9_-]` ID (required)
  - `title`: string (fallback `"(untitled)"` if missing)
  - `author`: string (fallback empty)
  - `videoThumbnails`: optional array of `{ url, width, height }`; use a valid thumbnail URL when available
- **Preconditions**: selected host exists; query after trim is non-empty (otherwise show validation, no fetch).
- **Timeout**: 10 seconds; cancel in-flight requests on new search/host switch.
- **Failure handling**: network/CORS error, timeout, non-2xx, invalid JSON → error state + Retry (re-run last mode/query); keep manual form; clear current-video selection if results no longer valid.
- **Empty results**: `resultsStatus = "empty"` with visible "No videos found" message.

## 3. Invidious Trending API

- **URL**: `https://<selected-host>/api/v1/trending?type=video`
- **Response/mapping/failure handling**: same as search result normalization; used by "Browse trending".
- **Timeout**: 10 seconds; cancellable on host switch.

## 4. Invidious Embedded Player

- **URL**: `https://<selected-host>/embed/<validated-videoId>`
- **Usage**: `iframe src` set only after a result is selected; `title` attribute provided; `allowfullscreen` allowed; iframe is not used to load arbitrary URLs or browse non-embed pages.
- **Rationale**: Invidious allows framing only for `/embed/*` paths via CSP `frame-ancestors`; all other Invidious pages are not embeddable.
- **Failure fallback**: Always provide an "Open current video on YouTube" link (`https://www.youtube.com/watch?v=<videoId>`, `target="_blank"`, `rel="noopener noreferrer"`). Show fallback guidance if iframe error/timeout or user selects another host; do not claim playback succeeded in cross-origin cases.

## 5. YouTube Playlist Link

- **URL format**:

```text
https://www.youtube.com/watch_videos?video_ids=<id1,id2,...>&title=<encodeURIComponent(trimmedTitle)>
```

- **Inputs**: ordered, deduplicated valid 11-character video IDs; non-empty trimmed title.
- **Behavior**: opening the URL redirects to YouTube's temporary playlist (`watch?...&list=...`) carrying the supplied title; no sign-in or account access required. Does not save a permanent playlist to the user's YouTube library.
- **Validation/limits**:
  - Do not produce a link when title is empty/whitespace, no valid videos remain, or final URL length exceeds 2048 characters.
  - On length overflow, show explanation and keep inputs; never truncate silently.

## 6. Outbound Link Security

- External links (playlist open, current-video YouTube fallback) use `target="_blank"` with `rel="noopener noreferrer"`.
- No calls to YouTube Data API, no OAuth, no analytics/telemetry endpoints, no server upload of titles or video lists.
- No API keys or secrets are stored in the repository or shipped to the browser.
