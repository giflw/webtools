# Research: Remove Source View Tool

## Decision 1: Delete the Source View tool page, assets, and catalog entry

- **Decision**: Remove `src/tools/source-view.njk`, `src/assets/css/source-view.css`,
  `src/assets/js/lib/source-view.js`, and the Source View entry from `src/_data/tools.json`.
- **Rationale**: FR-001 requires that the catalog no longer list Source View and FR-002 requires
  that the published site include no dedicated page, form, or source-view functionality.
  Deleting the files removes both the functionality and its dead assets.
- **Alternatives considered**:
  - Remove only the catalog entry while leaving the page reachable: rejected by FR-002.
  - Replace the page with a "removed" placeholder: rejected because the address must not
    provide a tool page.

## Decision 2: Retain the home page black-and-white palette and shared theme

- **Decision**: Keep `src/assets/css/home.css` and its inclusion in `src/index.njk`; leave
  `src/assets/css/theme.css` and `src/_data/site.json` unchanged.
- **Rationale**: FR-004 and the spec assumptions state the palette is an independent change
  that remains in effect; the YouTube Playlist Builder keeps the shared theme.
- **Alternatives considered**: Reverting the home page palette: rejected because it was not
  requested.

## Decision 3: Remove Source View-specific tests and docs, keep remaining verification intact

- **Decision**: Delete `tests/unit/source-view.test.mjs` and `tests/e2e/source-view.spec.js`,
  remove Source View assertions from `tests/e2e/catalog.spec.js`, update `README.md` so it no
  longer advertises the tool, and keep all remaining tool tests passing.
- **Rationale**: FR-006 and SC-004 require accurate documentation and no regressions in
  remaining tools; constitution IV requires `npm test` to pass before merge.
- **Alternatives considered**: Leaving obsolete tests or docs in place: rejected because they
  would reference deleted functionality and break verification.

## Decision 4: No external interfaces

- **Decision**: The removal exposes no external interfaces and changes no external endpoints.
- **Rationale**: The site is static and hosted on GitHub Pages.
- **Alternatives considered**: None.

## Dependencies and integration

- The change touches only the existing static site stack: Eleventy 3.2.0, Nunjucks templates,
  plain ES-module JavaScript, and Playwright for tests.
- No new runtime dependencies; no constitution violations.
