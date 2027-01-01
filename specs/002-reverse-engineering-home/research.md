# Research: Reverse Engineering and Home with Black-and-White Palette

## Decision 1: The source view fetches the target, shows its raw HTML, and lists external CSS/JS resources

- **Decision**: The source view fetches the target URL and displays the response HTML, and also lists the external CSS resources (`<link rel="stylesheet">` href values) and external JavaScript resources (`<script src="...">` values) extracted from that HTML. Inline style/script blocks are not listed as resources.
- **Rationale**: The spec's User Story 1 requires "the raw HTML of the response" and FR-004 requires listing the external CSS/JS resources; no script execution is allowed because the feature is static, client-side only, and must not cause side effects.
- **Alternatives considered**:
  - Raw HTML only: rejected because the clarified requirement adds CSS/JS extraction.
  - Rendering the page in an iframe: rejected because it would execute scripts and produce a rendered view, not a source view.
  - Using browser DevTools protocol: rejected because it requires a connected browser automation runtime, conflicting with the static GitHub Pages hosting constraint.

## Decision 2: The source view is a new tool page registered in the catalog

- **Decision**: A new tool page (registered in the catalog like the existing tools) provides the source view form: enter a target URL and request the source view.
- **Rationale**: The clarified choice places the capability as a tool; the site's catalog/tool-page pattern supports discoverability and registration.
- **Alternatives considered**:
  - Control on the home page: rejected because the clarification chose "new tool page".
  - A standalone page not in the catalog: rejected because the site's catalog pattern is the source of tool discoverability.

## Decision 3: A target URL is invalid or the request fails for empty/whitespace-only URLs, unsupported URL schemes, unreachable targets, or non-HTML responses

- **Decision**: These cases show a clear validation message or error and produce no source (no `PageSource`).
- **Rationale**: The clarified FR-005 requires a clear error for each of these cases, and the source view must not display partial or empty output for a failed request.
- **Alternatives considered**: Treating an unreachable target as an empty HTML response: rejected because the request failed; treating an unsupported scheme as a fetch failure: rejected because the input is invalid before any request.

## Decision 4: The black-and-white palette applies to the home page only

- **Decision**: The home page is restyled with a black-and-white inspired (monochrome) palette: black text on white background, with shades/grays for surfaces and borders.
- **Rationale**: The clarified choice restricts the palette change to the home page; other pages keep the standard light theme.
- **Alternatives considered**:
  - Apply the monochrome palette to all pages: rejected because the clarification chose "home page only".
  - Add an opt-in mode toggle: rejected because the feature request asks for the home page to have the palette, not for a user-selectable mode.

## Decision 5: No external interfaces

- **Decision**: The feature exposes no external interfaces (no API, no CLI, no new endpoints).
- **Rationale**: The site is static and hosted on GitHub Pages; all functionality is client-side.
- **Alternatives considered**: None.

## Dependencies and integration

- The feature builds on the existing static site stack: Eleventy 3.2.0, Nunjucks templates, plain ES-module JavaScript, Playwright for tests.
- No new runtime dependencies; all new behavior is implemented with standard browser APIs (fetch, DOM parsing).
