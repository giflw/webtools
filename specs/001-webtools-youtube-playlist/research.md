# Research: Webtools Catalog and YouTube Playlist Builder

**Feature**: `specs/001-webtools-youtube-playlist`  
**Date**: 2026-12-31

All items that were open in the technical context are resolved. External service behavior was checked against live endpoints and the Invidious source on 2026-12-31; third-party behavior may change, so the implementation keeps the fallbacks required by the spec.

## 1. Static Site Generator

- **Decision**: Use **Eleventy (11ty) 3.2.0** with **Nunjucks** templates, plain CSS, and vanilla ES-module JavaScript, built with Node.js and managed by npm.
- **Rationale**:
  - Eleventy is a small Node-based static site generator that needs no backend or framework runtime; its output is plain HTML/CSS/JS deployable to GitHub Pages.
  - Global data files (`src/_data/*.json`) provide a single catalog source and a single site/theme configuration source, matching FR-004 and FR-005.
  - Nunjucks layouts and includes let every page share one base layout and navigation without a component framework.
  - Plain CSS custom properties can be populated from the central theme configuration while keeping the pages static and dependency-free at runtime.
  - Node.js 26 and npm are already available in the development environment; Playwright and Node's built-in test runner integrate without extra tooling.
- **Alternatives considered**:
  - **Jekyll**: GitHub Pages' built-in generator, but it adds a Ruby/Bundler toolchain and its GitHub Pages build restricts plugins/versions. The local environment has no `jekyll` binary, so local verification and CI would require extra Ruby setup.
  - **Astro**: Powerful but introduces a larger framework/tooling surface for two static pages and a client-side form; unnecessary complexity for this scope.
  - **Plain HTML + hand-written build script**: Avoids dependencies but recreates catalog/theme templating that Eleventy already provides.

## 2. Embedded YouTube Browsing via Invidious

- **Decision**: Use a **tool-managed video browser** backed by the selected public Invidious instance:
  - The page fetches search results from `GET {instance}/api/v1/search?q=<encoded>&type=video` and trending videos from `GET {instance}/api/v1/trending?type=video`.
  - Results are rendered in the page. Selecting a result sets the tool's current video and loads `GET {instance}/embed/<videoId>` in an embedded iframe.
  - The "Add current video" button adds the tool's tracked current video to the playlist; the tool never tries to read the cross-origin iframe's address.
- **Rationale**:
  - YouTube's full site sends `X-Frame-Options: SAMEORIGIN` (verified via response headers), so it cannot be framed.
  - Invidious's own source (`src/invidious/routes/before_all.cr`) restricts framing to `/embed/*` (`frame-ancestors 'self' file: http: https:`) and blocks framing of all other pages (`frame-ancestors 'none'`). Therefore only `/embed/:id` is a viable embedded Invidious view.
  - Browser same-origin rules prevent reading the current URL of any cross-origin iframe; controlling the selected video ID in page state is the only static-hosting-compatible way to implement "add current video".
  - Search/trending APIs return video objects containing at least `type`, `videoId`, `title`, and `author`, which is sufficient for the results list.
- **Alternatives considered**:
  - **Full Invidious site inside iframe + URL detection**: Invidious itself blocks non-embed pages from framing, and cross-origin iframe URLs are unreadable.
  - **Same-origin proxy / serverless backend**: Would enable arbitrary page navigation and URL reading, but violates the static-only GitHub Pages requirement.
  - **Full Invidious site in iframe with manual URL paste**: Rejected by the clarification answer; the tool-managed search/browse flow (Option A) was chosen.

## 3. Official Public Invidious Instance List

- **Decision**:
  - Fetch `https://api.invidious.io/instances.json?sort_by=type,users` directly from the browser when embedded mode opens. The endpoint returns `Access-Control-Allow-Origin: *` (verified).
  - Parse each `[host, metadata]` entry and keep entries where `metadata.type === "https"` and `metadata.uri` is a valid `https:` URL. Deduplicate by hostname. Keep all public HTTPS instances so the selector reflects the official list.
  - Record metadata flags (`api`, `cors`, `monitor.down`) when present and show a clear status/label for unavailable or API/CORS-disabled hosts. The metadata can be missing or stale; treat missing as unknown rather than unsupported.
  - Choose the default host as the first non-down HTTPS instance with API/CORS metadata not false; if none, fall back to the first non-down HTTPS instance, then the first HTTPS instance. The visitor can change the host at any time through the selector.
  - On host switch: preserve playlist title/entries/generated link, cancel in-flight requests from the old host, clear search results/current video/player, and let the visitor search or browse on the new host.
  - On list fetch failure or empty usable list: show an error with a retry action; never fabricate instances; the manual playlist form stays usable.
- **Rationale**: The official list is the source mandated by the spec and user clarification. Because public instances frequently change or restrict API/CORS, the selector must survive failures and switching rather than assuming any single host works.
- **Alternatives considered**:
  - Bundling a hard-coded instance list at build time: quickly becomes stale and does not reflect "list of public Invidious instances of Invidious itself".
  - Filtering out instances with `api: false` or `cors: false`: would hide public instances from the requested official list; instead show them with status and let the failure fallback handle them.
  - Fetching via a proxy: unnecessary because the official list allows browser CORS; a proxy would violate the no-backend constraint.

## 4. Invidious Failure Handling

- **Decision**:
  - Apply a request timeout (10 seconds) with `AbortController` to instance-list, search, and trending requests.
  - Classify errors from network failure, timeout, non-2xx responses, invalid JSON, and malformed payloads. Show a visible error with a Retry action; keep the manual form usable.
  - Render loading, empty-results, and error states distinctly for the search/browse area.
  - For player failures, always show an "Open on YouTube" link for the current video and a note that another Invidious instance can be selected if the player does not load. Show a loaded/fallback state when the iframe fails to load or does not load within a reasonable timeout; do not hide the manual fallback.
- **Rationale**: Public Invidious instances are third-party and may disable API/CORS, block datacenter clients, or fail to serve media. The spec requires graceful fallback (FR-018, FR-023, SC-009).

## 5. YouTube Playlist Link

- **Decision**: Build the generated playlist link as:

  `https://www.youtube.com/watch_videos?video_ids=<comma-separated video IDs>&title=<encodeURIComponent(title)>`

  - Preserve the entered video order and deduplicate by video ID before building the URL.
  - URL-encode the title; preserve punctuation, emoji, and non-Latin text.
  - Reject generation if the final URL exceeds **2048 characters**; show an explanatory message and keep the entered title/list. Do not render a truncated link.
- **Rationale**: Verified on 2026-12-31 that `watch_videos` returns a `303` redirect to a YouTube `watch?...&list=...` temporary playlist and that the supplied `title` appears in the resulting playlist page data. This matches the spec's shareable-link, no-sign-in requirement.
- **Alternatives considered**:
  - YouTube Data API playlist creation: requires OAuth/API key and a backend or exposed credentials; violates static/no-sign-in constraints.
  - Creating a saved playlist in the user's account: out of scope and requires authentication.
  - Truncating long lists: spec FR-024 forbids silently broken/truncated links.

## 6. Input Parsing Rules

- **Decision**:
  - Split the entries field on newlines and commas, trimming surrounding whitespace and dropping blank entries.
  - Recognize bare video IDs matching `^[A-Za-z0-9_-]{11}$`.
  - Recognize URLs with hosts `youtube.com`, `www.youtube.com`, `m.youtube.com`, `music.youtube.com`, `youtu.be`, `www.youtu.be`, `youtube-nocookie.com`, and `www.youtube-nocookie.com` (case-insensitive) and paths:
    - `/watch` with a valid `v` query parameter
    - `/shorts/<id>`
    - `/embed/<id>`
    - `/live/<id>`
    - `/v/<id>`
    - `youtu.be/<id>`
  - Ignore extra query parameters/fragments (timestamps, tracking parameters). A playlist URL without a single video ID (for example `youtube.com/playlist?list=...`) is invalid and explained.
  - Report each invalid entry with its raw text and a reason; exclude invalid entries from the playlist.
  - Deduplicate by normalized video ID, keeping the first occurrence; surface a duplicate-entry notice/count.
- **Rationale**: Covers all input forms required by FR-007 while rejecting non-video/ambiguous entries. Pure functions make parsing straightforward to unit-test.

## 7. State and Persistence

- **Decision**: Keep all playlist and embedded-mode state in memory in the browser (a single state object plus pure derivation functions). Do not use `localStorage`, `sessionStorage`, cookies, analytics, or network submission of user entries. Reloading resets state as specified.
- **Rationale**: Matches FR-023/FR-025 and the session-only assumption; also avoids storing user lists on shared devices. The playlist link is derived reactively from the current title and parsed entries, and the embedded "add current video" action appends a `https://www.youtube.com/watch?v=<id>` line to the entries field and triggers the same derivation.

## 8. Security and Rendering

- **Decision**:
  - Render user-provided text and third-party API strings with DOM `textContent`/safe attributes, never `innerHTML`.
  - Validate every Invidious host against the fetched official HTTPS URL list before constructing API/iframe URLs; reject non-`https:` URLs.
  - Use `rel="noopener noreferrer"` on external new-tab links and a descriptive `title` on the player iframe.
  - Embed only `{host}/embed/<validatedVideoId>`; never embed arbitrary visitor-supplied URLs.
- **Rationale**: Prevents XSS and malicious iframe/host injection when consuming third-party JSON.

## 9. Theme and Layout Approach

- **Decision**: Implement a clean, responsive portfolio theme using CSS custom properties. `src/_data/site.json` holds site identity and theme tokens; the base layout exposes those tokens as CSS variables, and one shared stylesheet styles header, navigation, catalog cards, and tool pages. No CSS framework is added.
- **Rationale**: Satisfies central theme configuration and consistent pages (FR-004), keeps the payload small, and gives full control over WCAG 2.1 AA contrast and responsive behavior. The catalog home page renders a card per `tools.json` entry with name, description, and dedicated page link; tool pages use the same base layout.

## 10. Testing Strategy

- **Decision**:
  - **Unit tests**: Node's built-in `node --test` runner against pure ES modules (YouTube parsing, playlist URL generation/deduplication, URL-length guard, Invidious instance normalization/filtering, API/embed URL construction, result normalization).
  - **E2E tests**: Playwright (Chromium) against a built Eleventy server, with `page.route` mocks for `api.invidious.io` and the selected Invidious API/embed endpoints so deterministic tests cover catalog navigation, form validation, playlist generation, host selector loading/switching/errors, search/browse states, add-current-video, duplicate handling, and embedded state preservation. One smoke test can load the page without mocks to verify graceful network fallback.
  - **Build/deploy verification**: `npm run build` must emit `_site/index.html`, `_site/tools/playlist-builder/index.html`, and shared assets; CI runs tests before deploy.
- **Rationale**: Meets spec acceptance scenarios without depending on volatile public Invidious instances. Unit tests isolate pure logic; Playwright verifies real DOM/iframe src behavior and accessibility-facing labels.

## 11. Deployment to GitHub Pages

- **Decision**: Use a GitHub Actions workflow (`.github/workflows/pages.yml`) with Node 24 (or current LTS) and npm:
  - Trigger on push to `main`, pull requests, and `workflow_dispatch`.
  - Run `npm ci`, install Playwright Chromium, run unit + E2E tests, and run `npm run build`.
  - Deploy `_site` via `actions/configure-pages`, `actions/upload-pages-artifact`, and `actions/deploy-pages` on `main` only, with `pages: write` and `id-token: write` permissions.
  - Use Eleventy `pathPrefix` controlled by a `BASE_PATH` environment variable (default `/`); CI sets `/webtools/` for this project-pages repository, and all internal links/assets go through Eleventy's `url` filter. This also allows a custom domain later by setting `BASE_PATH=/`.
- **Rationale**: The site must publish to GitHub Pages with no server runtime (FR-001) and remain fully functional under the `/webtools/` project-site base path.

## 12. Sources Consulted

- YouTube `watch_videos` endpoint headers and rendered page (checked via HTTP requests on 2026-12-31): `303` redirect to a temporary playlist; supplied title rendered in page data.
- Invidious official instances API: `https://api.invidious.io/instances.json?sort_by=type,users` (CORS `*`, array of `[host, metadata]` entries).
- Invidious source (`iv-org/invidious`, `master`):
  - `src/invidious/routes/before_all.cr`: CSP `frame-ancestors` allows only `/embed/*`.
  - `src/invidious/routes/api/v1/search.cr`: search API route.
  - `src/invidious/routes/api/v1/feeds.cr`: trending API route.
  - `src/invidious/routes/embed.cr`: embed route `/embed/:id`.
- YouTube response headers: `X-Frame-Options: SAMEORIGIN` on `www.youtube.com`.
