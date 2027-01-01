# Bug Fix: Invidious Result Add Button Label Visibility

- **Slug**: invidious-add-button-icon
- **Date**: 2027-01-01
- **Assessment**: `.specify/bugs/invidious-add-button-icon/assessment.md`

## Changes Made

- `src/assets/js/playlist-builder.js`: added `icon-only-tooltip` class to the Invidious result add button so it uses the icon-only presentation.
- `src/assets/css/theme.css`: added `.icon-only-tooltip` styles that keep the label visually hidden at all sizes and show it as a tooltip on hover/focus/focus-visible/active (touch-equivalent).

## Verification

- `npx playwright test --reporter=line` — pass (42 passed)

## Deviations from Assessment

- None. Kept existing `aria-label` ("Add <videoId> to playlist") and `title` ("Add to playlist") for accessibility.

## Follow-ups

- Manual smoke check for hover/focus tooltip on desktop and touch focus behavior.
- Run `/speckit.bug.test slug=invidious-add-button-icon` for formal verification record.
