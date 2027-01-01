# Quickstart & Validation Guide: Search Tab Controls and Per-Entry Re-Search

**Feature**: `specs/011-search-tab-controls`

Run `npm ci`, `npx playwright install chromium`, `npm run build`, `npm run serve`, `npm test`.
Verify tab close buttons discard cached results, auto-close chip is enabled by default and
closes only the originating tab when adding a result, the per-entry search button beside
Remove creates/selects a tab for the raw entry text/ID with no duplicates, and there are no
regressions or horizontal scrolling at 360–1920 px in en/pt/es.
