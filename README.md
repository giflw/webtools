# Webtools

A static portfolio of small browser tools, built with [Eleventy](https://www.11ty.dev/) and published on GitHub Pages. All tool logic runs in the visitor's browser; there is no backend, database, account system, analytics, or stored user data.

The initial catalog contains two tools: **YouTube Playlist Builder**, which turns a title and a list of YouTube links or video IDs into one shareable playlist link and can discover videos through public Invidious instances, and **Base64 Encoder/Decoder**, which encodes UTF-8 text to Base64 and decodes valid Base64 back to text.

## Requirements

- Node.js 22 or newer and npm. The local environment was verified with Node 26 and npm 11.
- For browser tests, Playwright Chromium (`npx playwright install chromium`).

## Local development

```bash
npm install
npx playwright install chromium
npm run serve
```

`npm run serve` starts Eleventy at `http://localhost:9000/`.

- Catalog: `http://localhost:9000/`
- Playlist Builder: `http://localhost:9000/tools/playlist-builder/`
- Base64 Encoder/Decoder: `http://localhost:9000/tools/base64-tool/`

Build the static output into `_site/`:

```bash
npm run build
```

The output is plain HTML, CSS, and ES-module JavaScript. No server runtime is needed in production.

## Tests

```bash
npm run test:unit   # Node test runner: parsing, playlist URL, Invidious helpers, Base64 conversion
npm run test:e2e    # Playwright Chromium with mocked Invidious endpoints
npm test            # unit + E2E + build
```

Playwright mocks `api.invidious.io` and the selected Invidious hosts, so the automated tests do not depend on third-party instance availability. One manual smoke check against live public instances can be useful, but public instances may change, disable API/CORS, or block framing at any time.

## Central site configuration and catalog

- `src/_data/site.json` holds the shared site name, description, and theme tokens. The base layout emits these values as CSS custom properties, so editing this file updates every page.
- `src/_data/tools.json` is the catalog. The home page renders one card per entry with name, description, and a link to the tool's dedicated page.
- `src/_includes/layouts/base.njk` is the shared page shell (header, navigation, footer, skip link, landmarks).
- `src/assets/css/theme.css` is the shared responsive portfolio theme; it also applies dark theme tokens when the system prefers `prefers-color-scheme: dark`.
- `src/assets/css/home.css` applies a black-and-white inspired monochrome palette to the catalog home page only, in both light and dark modes. Tool pages keep the shared theme.


### Adding a new tool

1. Create a page under `src/tools/`, for example `src/tools/example.njk`:

   ```njk
   ---
   layout: layouts/base.njk
   title: Example Tool
   description: A short description for the Example Tool page.
   ---

   <div class="page-heading">
     <h1>Example Tool</h1>
     <p class="lead">What this tool does.</p>
   </div>

   <!-- tool markup; add `styles` and `scripts` front matter lists for assets -->
   ```

2. Register it in `src/_data/tools.json`:

   ```json
   {
     "id": "example",
     "name": "Example Tool",
     "description": "What this tool does, shown on the catalog card.",
     "url": "/tools/example/",
     "status": "available"
   }
   ```

3. Rebuild. The new card appears on the home page and links to `/tools/example/`; no shared layout or theme changes are needed.

## GitHub Pages and `BASE_PATH`

The repository is configured as a GitHub Pages project site under `/webtools/`. Eleventy's `pathPrefix` comes from the `BASE_PATH` environment variable, defaulting to `/`.

```bash
BASE_PATH=/webtools/ npm run build
```

All internal links and asset URLs go through Eleventy's `url` filter, so they resolve under whichever base path is configured. To preview the project-site build locally, serve `_site/` under the `/webtools/` prefix (or set `BASE_PATH=/` when serving at the root). The GitHub Actions workflow in `.github/workflows/pages.yml` verifies pull requests and deploys `_site/` to GitHub Pages from `main` using `/webtools/`.

If a custom domain is attached and the site is served from the root, change the workflow build environment to `BASE_PATH: /`.

## YouTube playlist link behavior

The playlist input parses entries separated by newlines or commas, and derives the playlist link live as you type inside the **Build your playlist** block—no generate button click is needed. Supported inputs include bare 11-character video IDs and YouTube watch, `youtu.be`, Shorts, embed, live, and `/v/` links on supported YouTube domains (including `m.`, `music.`, and `youtube-nocookie.com`), with extra query parameters, timestamps, and fragments ignored. Invalid entries are identified and excluded; duplicate video IDs are kept once at their first occurrence.

The generated link uses YouTube's `watch_videos` form:

```text
https://www.youtube.com/watch_videos?video_ids=<comma-separated IDs>&title=<URL-encoded title>
```

Opening it creates a temporary playlist on YouTube with the entered title and does not require sign-in or save a permanent playlist to the visitor's library. If the URL would exceed 2048 characters, generation is blocked with an explanation instead of producing a broken or truncated link.

The tool also builds a message from each playlist entry's video title (one per line; video IDs
or original text when a title is unknown), followed by a blank line and the current generated
playlist link. The message is shown on the page, and a **Copy message** button copies it to the
clipboard (with a manual copy fallback).

A **Share** button next to the generated link/message reveals four options: **Copy**,
**WhatsApp**, **Telegram**, and **Email**. Copy shares the exact video-title message; the other
options open prefilled `wa.me`, `t.me/share/url`, or `mailto:` targets. No data is sent to any
project-owned server.

## Embedded Invidious mode and fallbacks

Embedded browsing uses public Invidious instances instead of framing YouTube's full site (YouTube blocks framing, and cross-origin iframe URLs cannot be read). The **Discover with Invidious** block occupies the second block position and loads automatically on page open with no browse toggle. The tool:

1. Fetches the official public instances list from `https://api.invidious.io/instances.json?sort_by=type,users` and keeps public HTTPS instances.
2. Provides an **Invidious instance** selector with the active host marked and status hints for instances reported as unavailable, API-disabled, or CORS-disabled.
3. Searches via `GET {host}/api/v1/search?q=<query>&type=video` or browses `GET {host}/api/v1/trending?type=video` and lists normalized video results in the page.
4. Plays the selected result in `{host}/embed/<videoId>` and tracks that current video in tool state.
5. Adds the tracked current video to the playlist as a standard YouTube watch URL and updates the generated playlist link immediately.
6. Automatically turns each unrecognized line in the playlist input into an Invidious search term (one line = one term, with a short debounce), giving each term its own results tab; there is no separate search term input in the Invidious block, and results are never added automatically—the visitor selects a result to add.
7. Each result row has a **+** button that adds that video directly to the playlist, with notification feedback.

If the official instance list, a selected instance's API, or the embedded player fails or is blocked, the page shows a clear error or fallback message with retry or instance-switching options, offers an **Open on YouTube** link, and keeps the manual playlist form fully usable. The player fallback note is shown near the player, and a load timeout surfaces a warning within 5 seconds.

State is session-only and in memory; reloading the page resets the selected host, search terms and results, current video, playlist title, entries, and generated link. No titles or video lists are sent anywhere except the visitor's own browser requests to `api.invidious.io`, the selected Invidious instance, and links the visitor chooses to open on YouTube.

## Base64 Encoder/Decoder tool

- `src/tools/base64-tool.njk`, `src/assets/js/base64-tool.js`, `src/assets/js/lib/base64.js`,
  and `src/assets/css/base64-tool.css` implement the Base64 tool, registered in
  `src/_data/tools.json` at `/tools/base64-tool/`.
- Enter UTF-8 text to encode to standard Base64 (RFC 4648), or enter Base64 to decode back to
  UTF-8 text; surrounding whitespace is ignored when decoding and invalid Base64 is rejected
  with a clear error and no output.
- Results are rendered with safe DOM APIs and copied via the clipboard with a fallback; input,
  direction, and output stay in memory only.
- A matrix green accent is applied by `src/assets/css/base64-tool.css` to this tool page only
  (`#008000`/white in light mode, `#3fb950`/dark text in dark mode, both WCAG 2.1 AA). The
  shared theme, home page monochrome palette, and other tools are unchanged.

## Internationalization

The site supports English (`en`), Portuguese (`pt`), and Spanish (`es`). The active language is
auto-selected from the visitor's browser locale (regional variants such as `pt-BR` and `es-MX`
map to their base language; unsupported locales fall back to English). A theme-matched language
combo box in the shared header offers **English**, **Português**, and **Español**; choosing one
switches visible text immediately and carries `?lang=<code>` on internal links for the visit.

- `src/assets/i18n/site.<lang>.json` holds shared strings: site shell, home page, catalog tool
  names/descriptions, status labels, and language selector labels.
- `src/assets/i18n/<tool>.<lang>.json` holds each tool's own strings (`playlist-builder`,
  `base64-tool`). Missing keys fall back to English, and raw translation keys are never shown.
- `src/assets/js/lib/i18n.js` and `src/assets/js/i18n-boot.js` load JSON resources via the
  configured base path and apply `data-i18n` attributes with safe DOM APIs.
- To add a language, create `site.<code>.json` and `<tool>.<code>.json` and add the code to
  `SUPPORTED_LANGUAGES`/`LANGUAGE_OPTIONS` in `src/assets/js/lib/i18n.js`. To add a tool,
  create `<tool>.{en,pt,es}.json` and set `i18nScope` in its page front matter.

### Search result tab controls

Each Invidious search result tab has a close button that discards its cached results. A chip-style
**Auto-close tab on add** toggle (enabled by default) closes a tab automatically when a result
from it is added to the playlist; toggle it off to keep tabs open. Each playlist entry row also has
a **Search** button beside **Remove** that opens a result tab for that entry's raw text or video ID
(or selects the existing tab if one already exists).
