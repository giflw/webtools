# Research: Base64 Encoder/Decoder Tool with Matrix Green Accent

## Decision 1: UTF-8-safe Base64 conversion with strict decode validation

- **Decision**: Encode UTF-8 text to standard Base64 using `TextEncoder` + `btoa`, and decode
  with `atob` + `TextDecoder` (fatal UTF-8 validation). Trim surrounding whitespace, reject
  non-Base64 characters and malformed padding, and verify the decoded bytes re-encode to the
  canonical input before showing output.
- **Rationale**: `btoa`/`atob` alone operate on Latin-1 strings and silently accept some
  malformed inputs; UTF-8 encoding plus canonical validation guarantees exact round trips for
  Unicode and clear errors for invalid Base64 (FR-002, FR-003, FR-004, SC-002).
- **Alternatives considered**:
  - Third-party Base64 library: rejected because constitution I requires no unnecessary
    dependencies and browser APIs suffice.
  - `btoa(input)` directly: rejected for non-ASCII UTF-8 corruption.

## Decision 2: Matrix green accent scoped to the Base64 tool page only

- **Decision**: Override `--color-accent` and `--color-accent-text` in a page-specific
  stylesheet (`src/assets/css/base64-tool.css`) loaded only by `src/tools/base64-tool.njk`.
  Light mode: `#008000` with `#ffffff` accent text (5.15:1). Dark mode: `#3fb950` with
  `#0d1117` accent text (~7.4:1).
- **Rationale**: The clarified FR-007 restricts matrix green to the Base64 tool; both variants
  meet WCAG 2.1 AA for normal text and links on their respective surfaces, satisfying
  constitution III. Existing pages keep their accents unchanged.
- **Alternatives considered**:
  - Change `src/_data/site.json` shared accent: rejected by the clarification (would change
    Playlist Builder and other tool pages).
  - Use pure `#00ff00` with black text: rejected because bright green links on white fail AA
    contrast.

## Decision 3: Copy with clipboard fallback and accessible status

- **Decision**: Use `navigator.clipboard.writeText` with a `document.execCommand("copy")`
  fallback on a selectable textarea, announcing success or failure in an ARIA live region.
- **Rationale**: Satisfies FR-005 and the clipboard edge case without adding dependencies.
- **Alternatives considered**: Clipboard-only without fallback: rejected because clipboard
  permission can be denied.

## Decision 4: No external interfaces

- **Decision**: The feature exposes no external interfaces or network calls.
- **Rationale**: Conversion is entirely local to the visitor's browser.
- **Alternatives considered**: None.

## Dependencies and integration

- Builds on the existing static site stack: Eleventy 3.2.0, Nunjucks templates, plain
  ES-module JavaScript, Playwright for tests. No new runtime dependencies.
