# Implementation Plan: Language Selector Combo Box Matching Theme Colors

**Branch**: `009-language-selector-combobox` | **Date**: 2027-01-01 | **Spec**: [spec.md](./spec.md)

## Summary

Replace the header language button group with a single native combo box labelled with native
language names, styled using the effective page theme tokens in light and dark modes.

## Technical Context

**Language/Version**: JavaScript (ES modules); Eleventy 3.2.0 + Nunjucks (existing stack)
**Primary Dependencies**: Eleventy 3.2.0, Playwright 1.66.1 (dev), Node >= 22
**Storage**: N/A (session-only; no cookies/localStorage)
**Testing**: Node test runner, Playwright Chromium
**Target Platform**: Web browser (Chromium), static GitHub Pages
**Project Type**: Static website / browser-only web tool
**Performance Goals**: Active option reflects locale within 1 second (SC-001)
**Constraints**: Static-only, no backend/storage/secrets; constitution v1.0.0; BASE_PATH=/webtools/
**Scale/Scope**: Shared base layout, i18n selector state/wiring, theme CSS, E2E tests

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- I. Static-First, Zero Backend: PASS — native select, URL `?lang=` persistence.
- II. Central Configuration and Catalog Extensibility: PASS — shared config unchanged.
- III. Accessibility, Responsive Layout, and Theme Consistency: PASS — labelled combobox,
  keyboard operation, theme tokens, WCAG 2.1 AA contrast, no horizontal scroll.
- IV. Test-First Verification: PASS — E2E tests updated first; `npm test` must pass.
- V. Privacy and Safe Rendering: PASS — no unsafe sinks or stored user data.

## Project Structure

```text
src/_includes/layouts/base.njk      # Native <select> language combo box
src/assets/js/lib/i18n.js           # Selector value sync and change handler
src/assets/css/theme.css            # Theme-matched combo box styles
tests/e2e/i18n.spec.js              # Combobox assertions
tests/e2e/catalog.spec.js           # Keyboard tab order
```

`contracts/` skipped: no external interfaces.
