# Implementation Plan: Search Tab Controls and Per-Entry Re-Search

**Branch**: `011-search-tab-controls` | **Date**: 2027-01-01 | **Spec**: [spec.md](./spec.md)

## Summary

Add close buttons to Invidious search result tabs, a chip-style auto-close toggle (enabled by
default) that closes a tab when one of its results is added, and a per-entry search button beside
each Remove button that creates/selects a result tab for the raw entry text/video ID.

## Technical Context

**Language/Version**: JavaScript (ES modules); Eleventy 3.2.0 + Nunjucks (existing stack)
**Primary Dependencies**: Eleventy 3.2.0, Playwright 1.66.1 (dev), Node >= 22
**Storage**: N/A (session-only in-memory state)
**Testing**: Node test runner, Playwright Chromium
**Target Platform**: Web browser (Chromium), static GitHub Pages
**Project Type**: Static website / browser-only web tool
**Performance Goals**: Tab close/auto-close/select within 1 second (SC-002)
**Constraints**: Static-only, no backend/storage/secrets; constitution v1.0.0; BASE_PATH=/webtools/; prerequisite: per-entry list with Remove buttons (006, implemented)
**Scale/Scope**: Playlist Builder template, JS, CSS, en/pt/es translations, unit/E2E tests

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- I. Static-First, Zero Backend: PASS — in-memory state only.
- II. Central Configuration and Catalog Extensibility: PASS — catalog/shared theme unchanged.
- III. Accessibility, Responsive Layout, and Theme Consistency: PASS — labelled close/chip/search
  controls, keyboard operation, WCAG 2.1 AA, no horizontal scroll.
- IV. Test-First Verification: PASS — unit/E2E tests written first; `npm test` must pass.
- V. Privacy and Safe Rendering: PASS — `textContent`, no unsafe sinks.

## Project Structure

```text
src/tools/playlist-builder.njk        # Auto-close chip toggle markup
src/assets/js/lib/search-tabs.js      # Pure tab normalization, close, select-or-create
src/assets/js/playlist-builder.js     # Tab close buttons, auto-close on add, entry search button
src/assets/css/playlist-builder.css   # Chip toggle and tab close styles
src/assets/i18n/playlist-builder.{en,pt,es}.json  # New labels
tests/unit/search-tabs.test.mjs
tests/e2e/invidious-browser.spec.js
```

`contracts/` skipped: no external interfaces.
