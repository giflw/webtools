# Bug Fix: Invidious "All" Tab and Instance Loading

- **Slug**: invidious-all-tab-instances
- **Date**: 2027-01-01
- **Assessment**: `.specify/bugs/invidious-all-tab-instances/assessment.md`

## Changes Made

- `src/assets/js/playlist-builder.js`: removed the "All" results tab and made per-term tabs the only tab view (defaults to first tab; no `-1` combined tab state for search tabs). Browse Trending now clears search tabs and shows global trending results.
- `src/assets/js/playlist-builder.js`: added static Invidious instance fallback (`STATIC_INVIDIOUS_INSTANCES`). Instances are seeded from the static list so the selector is usable immediately; dynamic `fetchInstances()` refresh runs on page load and replaces the list on success (preserving selected host when possible). On dynamic failure with a static list available, the selector remains usable and a retry/refresh message is shown.
- `src/assets/js/lib/invidious-instances.static.js`: added committed static fallback instance list (seeded from the Invidious instances API shape; refreshable by script).
- `scripts/update-invidious-instances.mjs`: added build/update script that fetches `https://api.invidious.io/instances.json?sort_by=type,users`, normalizes/filters instances, and rewrites the static fallback module.
- `package.json`: added `npm run update:invidious-instances` script.
- `tests/e2e/invidious-browser.spec.js`: updated E2E expectations for "no All tab" and for static-fallback behavior when dynamic instance refresh fails/returns empty; kept retry recovery to dynamic list.

## Verification

- `npm run test:unit` — pass (47 tests)
- `npx playwright test tests/e2e/invidious-browser.spec.js --reporter=line` — pass (15 passed)
- `npx playwright test --reporter=line` — pass (42 passed)

## Deviations from Assessment

- The static fallback list is committed as a seed and can be refreshed with `npm run update:invidious-instances`; the script uses the Invidious API (`api.invidious.io`) as the "site" source. In this environment the API was not reachable, so the committed seed is a small curated list in the expected normalized shape.
- Dynamic-refresh failure now keeps the selector usable and shows a soft warning/retry instead of the old blocking "No instances available" state (matches the requested fallback behavior).
- `runTermSearches([])` preserves an active trending view and avoids cancelling in-flight trending requests.

## Follow-ups

- Run `npm run update:invidious-instances` in a network-enabled environment to refresh the committed static list from the live Invidious directory.
- Consider running the update script as part of release/build if a fresh list is desired automatically.
- Run `/speckit.bug.test slug=invidious-all-tab-instances` to record formal verification evidence.
