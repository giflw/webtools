# Feature Specification: Reverse Engineering and Home with Black-and-White Palette

**Feature Branch**: `002-reverse-engineering-home`

**Created**: 2026-12-31

**Status**: Draft

**Input**: User description: "reverse engeneering and home with black and white inspired pallet"

## Clarifications

### Session 2026-12-31

- Q: Should the reverse-engineering capability extract CSS/JS resources from the target page? → A: Yes; the source view lists the external CSS and JavaScript resources (link rel="stylesheet" href values and script src values) without executing them.
- Q: Which resources count as extracted? → A: Only external resources. Inline style/script blocks remain part of the raw HTML display only.
- Q: Where does the source view live? → A: As a new tool page registered in the catalog like the other tools.
- Q: Which pages get the black-and-white palette? → A: The home page only; tool pages keep the standard light theme.
- Q: What counts as an invalid or failed source-view request? → A: Empty/whitespace-only target URL, unsupported URL scheme, unreachable target, or a response that is not HTML.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Inspect a webpage's source (Priority: P1)

A visitor opens the source view tool page, enters a target URL, and sees the page's raw HTML plus a list of the external CSS and JavaScript resources extracted from that HTML, without any script being executed and without the page being rendered. If the target URL is empty, unreachable, or returns a non-HTML response, a clear error is shown instead.

**Why this priority**: Developers and QA need a way to inspect a page's markup and its style/script references as served, without side effects from JavaScript execution.

**Independent Test**: Can be fully tested by [providing a target URL whose HTML is mocked, then asserting the visible content matches the raw HTML and that no script ran].

**Acceptance Scenarios**:

1. **Given** a target URL is entered, **When** the visitor requests the source view, **Then** the page displays the raw HTML of the response and lists the external stylesheet and script resource URLs extracted from that HTML.
2. **Given** the target HTML contains inline style/script blocks, **When** the source view is shown, **Then** those blocks are part of the raw HTML display only; they are not listed as extracted resources and no script is executed.
3. **Given** a target URL is empty or whitespace-only, **When** the visitor requests the source view, **Then** a clear validation message is shown and no source is displayed.
4. **Given** a target URL uses an unsupported URL scheme (for example `data:` or `about:`), **When** the visitor requests the source view, **Then** a clear validation message is shown and no source is displayed.
5. **Given** a target URL is unreachable (the request fails), **When** the visitor requests the source view, **Then** a clear error is shown and no source is displayed.
6. **Given** a target URL returns a non-HTML response (the content type is not HTML or the body is not parseable as HTML), **When** the visitor requests the source view, **Then** a clear error is shown and no source is displayed.

---

### User Story 2 - Apply a black-and-white palette to the home page (Priority: P2)

A visitor sees the home page rendered with a black-and-white inspired palette (monochrome: black text on white background, with shades/grays for surfaces and borders). Tool pages keep the standard light theme.

**Why this priority**: The portfolio should be able to present itself with a strictly monochrome look.

**Independent Test**: Can be fully tested by [emulating the palette expectations on the home page and asserting the computed colors].

**Acceptance Scenarios**:

1. **Given** the home page is viewed, **When** it renders, **Then** all surfaces, text, and accents use black, white, or gray tones only.
2. **Given** a tool page (other than the home page) is viewed, **When** it renders, **Then** it does not inherit the black-and-white palette (it keeps the standard light theme).

---

### Edge Cases

- Empty or whitespace-only target URL: the request is blocked with a visible validation message.
- Unsupported URL scheme (for example `data:` or `about:`): the request is blocked with a visible validation message.
- Unreachable target URL: a clear error is shown and no source is displayed.
- Target URL returns a non-HTML response: a clear error is shown and no source is displayed.
- Target HTML contains inline style/script blocks: they remain part of the raw HTML display only; no script is executed and they are not listed as extracted resources.
- Target HTML contains no external CSS or JavaScript resources: the raw HTML is displayed and the extracted resource list is empty (not an error).
- The source view tool is registered in the catalog: the home page lists it with its name and description, and its page is reachable.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The site MUST be publishable as static pages on GitHub Pages and MUST require no server-side runtime.
- **FR-002**: The site MUST provide a source-view tool page (registered in the catalog like the other tools) where the visitor enters a target URL.
- **FR-003**: The source view MUST display the raw HTML of the response without executing any script and without rendering the target page.
- **FR-004**: The source view MUST list external CSS resources (link rel="stylesheet" href values) and external JavaScript resources (script src values) extracted from the target HTML; these resources are not fetched or executed.
- **FR-005**: The source view MUST show a clear error when the target URL is empty, whitespace-only, uses an unsupported URL scheme, is unreachable, or returns a non-HTML response; in those cases no source is displayed.
- **FR-006**: The source view MUST NOT treat inline style/script blocks as extracted resources; they remain part of the raw HTML display only.
- **FR-007**: The home page MUST use a black-and-white inspired palette (monochrome: black text on white background, with shades/grays for surfaces and borders).
- **FR-008**: The black-and-white palette MUST apply to the home page only.

### Key Entities

- **SourceViewTarget**: A user-entered target URL; has a url field.
- **PageSource**: The source view result for a target URL; has the raw html, an ordered list of extracted external CSS resources, an ordered list of extracted external JavaScript resources, and extraction status.
- **HomePalette**: A token set for the black-and-white inspired palette (background, surface, text, muted, border) applied to the home page.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A visitor can view the raw HTML of a target URL within 2 seconds.
- **SC-002**: The home page renders using only black, white, and gray tones.
- **SC-003**: Invalid source-view requests are explained to the user within 1 second.
- **SC-004**: The black-and-white palette is applied consistently to the home page.

## Assumptions

- The reverse-engineering capability is limited to static, client-side inspection: the site fetches the target response, parses its HTML, and lists external resource URLs; it does not execute scripts, fetch or load the listed resources, or render the target page.
- Inline style/script blocks are part of the raw HTML display only and are never listed as extracted resources.
- The black-and-white palette applies to the home page only; other pages keep the standard light theme.
- The site remains static and no backend is required.
