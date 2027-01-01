# Bug Fix: Remove Trending Videos Button

- **Slug**: remove-trending-button
- **Date**: 2027-01-01
- **Assessment**: `.specify/bugs/remove-trending-button/assessment.md`

## Changes Made

- `src/tools/playlist-builder.njk`: removed the "Browse trending" button and updated help/status copy to remove trending references.
- `src/assets/js/playlist-builder.js`: removed trending button wiring/handler and trending-specific status/retry labels; retry now retries active search tabs.
- `src/assets/i18n/playlist-builder.{en,pt,es}.json`: updated `embedded.resultsStatus` copy and removed unused `embedded.trending` key.
- `tests/e2e/invidious-browser.spec.js`: removed the two trending-only E2E tests and removed the trending step from the large embedded-mode integration test.

## Verification

- `npm run test:unit` — pass (47 tests)
- `npx playwright test --reporter=line` — pass (40 passed)

## Deviations from Assessment

- Removed trending UI and trending-specific test coverage (not just hiding the button) to avoid dead controls/copy. Internal `runBrowse("trending")` code path remains unused but harmless.

## Follow-ups

- Consider deleting the unused trending code path if no future need.
- Run `/speckit.bug.test slug=remove-trending-button` for formal verification record.
