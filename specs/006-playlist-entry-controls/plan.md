# Implementation Plan: Playlist Entry Controls and Invidious Block Cleanup

**Branch**: `006-playlist-entry-controls` | **Date**: 2027-01-01 | **Spec**: [spec.md](./spec.md)

## Summary

Remove only the "Current video" panel from "Discover with Invidious", add a full-width disclaimer
at its bottom, tune block widths, and render a list of playlist entries with per-entry Remove and
Play/Stop controls plus a hidden-by-default YouTube embed player below the entries input.

## Technical Context

**Language/Version**: JavaScript (ES modules); Eleventy 3.2.0 + Nunjucks (existing stack)
**Primary Dependencies**: Eleventy 3.2.0, Playwright 1.66.1 (dev), Node >= 22
**Storage**: N/A (in-memory session-only state)
**Testing**: Node test runner (`node --test`), Playwright Chromium
**Target Platform**: Web browser (Chromium), static GitHub Pages
**Project Type**: Static website / browser-only web tool
**Performance Goals**: Play shows player within 2 seconds (SC-001)
**Constraints**: Static-only, no backend/storage/secrets; constitution v1.0.0; `BASE_PATH=/webtools/`
**Scale/Scope**: Playlist Builder template, JS, CSS, en/pt/es translations, E2E tests

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- I. Static-First, Zero Backend: PASS — all playback and state changes are browser-only.
- II. Central Configuration and Catalog Extensibility: PASS — catalog/shared theme unchanged.
- III. Accessibility, Responsive Layout, and Theme Consistency: PASS — labelled controls,
  keyboard operation, WCAG 2.1 AA contrast, no horizontal scroll.
- IV. Test-First Verification: PASS — E2E tests updated first, `npm test` must pass.
- V. Privacy and Safe Rendering: PASS — `textContent`, validated video IDs, no unsafe sinks.

## Project Structure

```text
src/tools/playlist-builder.njk        # Entry list, inline player, disclaimer, no current-video panel
src/assets/css/playlist-builder.css   # Block widths, entry list/player/disclaimer styles
src/assets/js/playlist-builder.js     # Entry list rendering, Remove/Play/Stop, YouTube embed
src/assets/i18n/playlist-builder.{en,pt,es}.json  # New labels
tests/e2e/playlist-builder.spec.js    # Updated + new E2E coverage
tests/e2e/invidious-browser.spec.js   # Updated (current-video panel removed)
```

`contracts/` skipped: no external interfaces.
