# Quickstart & Validation Guide: Webtools Catalog and YouTube Playlist Builder

**Feature**: `specs/001-webtools-youtube-playlist`  
**Date**: 2026-12-31

This guide defines how to run, build, and prove the feature end-to-end. Implementation details and data shapes live in [data-model.md](./data-model.md), [contracts/ui-contract.md](./contracts/ui-contract.md), and [contracts/external-services.md](./contracts/external-services.md).

## Prerequisites

- Node.js 22 or newer and npm (development environment verified with Node 26 / npm 11).
- A current desktop or mobile browser (Chromium-based browser used for automated E2E).
- Network access is optional for automated tests (external endpoints are mocked); manual Invidious smoke testing needs internet access.
- For local browser tests, Playwright Chromium is installed with `npx playwright install chromium` (CI uses `npx playwright install --with-deps chromium`).

## Setup

```bash
npm ci          # or: npm install, before a lockfile exists
npx playwright install chromium
```

## Run Locally

```bash
npm run build   # Eleventy builds src/ into _site/
npm run serve   # Eleventy dev server, default http://localhost:8080/
```

- Open `http://localhost:8080/` for the catalog home page.
- Open `http://localhost:8080/tools/playlist-builder/` for the first tool.
- Build output is plain static files under `_site/`; no server runtime is required in production.
- To preview the GitHub Pages project base path: `BASE_PATH=/webtools/ npm run build`, then serve `_site/` under a `/webtools/` prefix and confirm links/assets still resolve.

## Automated Verification

```bash
npm run test:unit   # Node built-in test runner: parsing, playlist URL, Invidious normalization
npm run test:e2e    # Playwright Chromium with mocked Invidious/list endpoints
npm test            # unit + E2E + build verification (as wired in package scripts)
```

Expected:
- All unit tests pass for YouTube input parsing (URL variants, bare IDs, invalid entries, dedupe/order), playlist URL/title encoding, 2048-character guard, official instance list parsing/filtering, default host selection, and Invidious API/embed URL construction.
- All Playwright tests pass without contacting real public Invidious instances.
- `_site/index.html` and `_site/tools/playlist-builder/index.html` exist after `npm run build`; no broken internal links or missing assets.
- GitHub Actions workflow runs verification on pull requests and deploys `_site/` to GitHub Pages on `main`.

## Manual Validation Scenarios

### 1. Catalog and Shared Theme (US1 / FR-002–FR-005 / SC-001, SC-002, SC-007)

1. Serve/build the site and open the home page at `/` (or `/webtools/` for project Pages).
2. Expect one catalog card for **YouTube Playlist Builder** with its description and a link to `/tools/playlist-builder/`.
3. Activate the link: the tool page opens on its own URL and uses the same header, navigation, colors, typography, and footer as the home page.
4. Add a temporary tool entry to `tools.json` plus a simple page using the base layout, rebuild, and confirm it appears on the home page without editing the base layout/theme.
5. Resize the viewport from 360 px to 1920 px: no horizontal page scrolling; tab through header, catalog, and form controls with visible focus.

### 2. Manual Playlist Generation (US2 / FR-006–FR-013 / SC-003, SC-004, SC-006)

1. On `/tools/playlist-builder/`, leave title/entries empty: neutral guidance is shown, with no playlist link.
2. Enter title `Road Trip 🚗` and entries mixing valid links/IDs, for example:
   - `https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s`
   - `https://youtu.be/9bZkp7q19f0?si=test`
   - `https://www.youtube.com/shorts/dQw4w9WgXcQ` (duplicate of first)
   - `dQw4w9WgXcQ` (duplicate)
   - `not-a-video` (invalid)
3. Expect:
   - Invalid entry `not-a-video` is identified with a reason and excluded.
   - Duplicate video appears once at first occurrence order.
   - One playlist link is derived immediately (also after selecting **Generate playlist**) with `https://www.youtube.com/watch_videos?video_ids=dQw4w9WgXcQ,9bZkp7q19f0&title=...` and the title preserved/encoded correctly.
   - **Copy playlist link** copies the link and announces success; **Open on YouTube** opens it in a new tab with `noopener noreferrer`.
4. Test blocking cases:
   - Blank/whitespace title → title error, no link.
   - Only invalid entries → “add at least one valid…” error, no link.
   - Very long title/list that pushes the URL over 2048 characters → length error, no link/copy/open, entered inputs retained.
5. Verify keyboard-only operation and accessible announcements for errors/copy status.

### 3. Embedded Invidious Mode and Host Selector (US3 / FR-014–FR-023 / SC-005, SC-009, SC-010, SC-011)

Automated tests mock the official instances list and selected instance API; this manual scenario can use either mocked tests or live network.

1. With a title already entered (e.g., `My Mix`), activate **Browse YouTube (Invidious)**.
2. Expect loading state while instances load; then the **Invidious instance** selector is populated with public HTTPS instances from Invidious's official list, with the active host marked. If the list request fails, expect an error + retry and the manual form still usable.
3. Select a host, then search a query (e.g., `lofi`) or activate **Browse trending**. Expect loading then result items with titles; empty results show “No videos found”; failed requests show an error with retry.
4. Select a result: expect the embedded player iframe to load `{selectedHost}/embed/<videoId>`, the current-video label to update, and **Open current video on YouTube** to point to YouTube for that ID.
5. Press **Add current video to playlist**: expect the video's YouTube URL appended to the playlist entries, the playlist link updated immediately, title/order preserved, and a success announcement. Press again: no duplicate, clear already-present message.
6. Switch to another Invidious host: playlist title/entries/generated link stay intact; results/current video/player reset to idle; search again works on the new host.
7. Clear/avoid selecting a video and press add: expect “Select a video first” style message and no playlist change.
8. Close and reopen embedded mode: selected host, search text/results/current video, and playlist state remain (until page reload).
9. Simulate blocked/failed instance or iframe: expect clear fallback guidance, a way to choose another instance, an **Open on YouTube** link, and the manual form still functional.

### 4. Static/GitHub Pages Verification (FR-001 / SC-007)

1. Run `npm run build`; verify output contains the home page, tool page, and shared assets only (no backend code).
2. Inspect generated links/assets with `BASE_PATH=/webtools/`: all internal URLs include `/webtools/`; with default `BASE_PATH=/`, they work at root.
3. Confirm no requests send titles/video lists to a server and no API keys/secrets are present in the repository; only browser calls to the official instances list, selected Invidious instance, and user-opened YouTube links occur.

## Expected Traceability

| Scenario | Spec coverage |
|----------|---------------|
| Catalog/theme/page addition | US1, FR-002–FR-005, SC-001, SC-002, SC-007 |
| Playlist form/parsing/link/copy/open/errors | US2, FR-006–FR-013, FR-024, SC-003, SC-004, SC-006 |
| Invidious mode/host selector/search/add/fallback | US3, FR-014–FR-023, SC-005, SC-009–SC-011 |
| Keyboard/responsive/accessibility | FR-026, FR-027, SC-008 |
| No server/storage/secrets | FR-001, FR-025, assumptions |
