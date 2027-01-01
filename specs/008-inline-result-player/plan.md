# Implementation Plan: Inline Invidious Result Player

**Branch**: `008-inline-result-player` | **Date**: 2027-01-01 | **Spec**: [spec.md](./spec.md)

## Summary

Move the embedded Invidious player into the selected search result component below its
thumbnail/description, auto-play on selection, and remove the separate player area and its
status/fallback block (fallback guidance moves into the selected result).

## Technical Context

**Language/Version**: JavaScript (ES modules); Eleventy 3.2.0 + Nunjucks (existing stack)
**Primary Dependencies**: Eleventy 3.2.0, Playwright 1.66.1 (dev), Node >= 22
**Storage**: N/A (in-memory session-only state)
**Testing**: Node test runner, Playwright Chromium
**Target Platform**: Web browser (Chromium), static GitHub Pages
**Project Type**: Static website / browser-only web tool
**Performance Goals**: Inline player appears within 2 seconds of selection (SC-001)
**Constraints**: Static-only, no backend/storage/secrets; constitution v1.0.0; BASE_PATH=/webtools/
**Scale/Scope**: Playlist Builder template, JS, CSS, en/pt/es translations, E2E tests

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- I. Static-First, Zero Backend: PASS — browser-only embed and state.
- II. Central Configuration and Catalog Extensibility: PASS — catalog/shared theme unchanged.
- III. Accessibility, Responsive Layout, and Theme Consistency: PASS — labelled iframe/fallback,
  keyboard operation, WCAG 2.1 AA, no horizontal scroll.
- IV. Test-First Verification: PASS — E2E tests updated first; `npm test` must pass.
- V. Privacy and Safe Rendering: PASS — `buildEmbedUrl` validates host and video ID,
  `textContent` for fallback messages.

## Project Structure

```text
src/tools/playlist-builder.njk        # Remove separate player area; inline player rendered per result
src/assets/js/playlist-builder.js     # renderResults inline player + autoplay + fallback
src/assets/css/playlist-builder.css   # Inline player styles
src/assets/i18n/playlist-builder.{en,pt,es}.json  # Inline fallback labels
tests/e2e/invidious-browser.spec.js   # Updated inline-player assertions
```

`contracts/` skipped: no external interfaces.
