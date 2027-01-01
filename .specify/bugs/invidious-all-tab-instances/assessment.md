# Bug Assessment: Invidious "All" Tab and Instance Loading

- **Slug**: invidious-all-tab-instances
- **Created**: 2027-01-01
- **Source**: pasted text
- **Verdict**: valid
- **Severity**: high

## Report (verbatim or summarized)

> invidious results should not hava an all tab
>
> invidious instances are not loading.
>
> Add a static list based on actual instances listed in the site and try to load them dinamically on page load. If success replace the static list entries. Add a build step to update the static list

## Symptom

Invidious search results render an "All" tab alongside per-term tabs, but the user expects no "All" tab. The Invidious instance selector fails to load instances (the UI shows the load error/empty state), blocking instance selection and search/trending. Expected: only per-term result tabs (or a single active term view) with no "All" tab; the instance selector is pre-populated with a static fallback list and then refreshed dynamically on page load, with a build step available to refresh that static list.

## Reproduction

1. Open `/tools/playlist-builder/` and wait for Invidious instances to load.
2. Observe the instance select shows "No instances available" / error state when the dynamic instances request fails (e.g. CORS/network/API issue against `https://api.invidious.io/instances.json?sort_by=type,users`).
3. Enter two unrecognized terms (e.g. `lofi` and `chill`) so multiple search tabs are created.
4. Observe the tab list includes an `All` button/tab in addition to per-term tabs.

[NEEDS CLARIFICATION: Which "site" should be the source of truth for the static instances list (api.invidious.io instances directory JSON, or another Invidious instances listing)?]

## Suspected Code Paths

- `src/assets/js/playlist-builder.js:706-718` — `renderResults()` always renders an `All` tab button (`role="tab"`, text `All`) and sets `activeTabIndex = -1` when clicked.
- `src/assets/js/playlist-builder.js:759-782` — when `activeTabIndex < 0`, results/status are taken from the global `embeddedState.results` ("all"/default) path rather than a specific per-term tab.
- `src/assets/js/playlist-builder.js:1005-1068` — `runTermSearches()` creates per-term tabs and sets `activeTabIndex = 0`; empty-term path resets to idle.
- `src/assets/js/playlist-builder.js:496-529` — `loadInstances()` fetches dynamically via `fetchInstances()` and on failure clears instances, sets error state, and leaves no selectable hosts.
- `src/assets/js/lib/invidious.js:9-11` — hardcodes `INSTANCES_URL = "https://api.invidious.io/instances.json?sort_by=type,users"`.
- `src/assets/js/lib/invidious.js:248-255` — `fetchInstances()` depends entirely on the remote endpoint and throws on empty/failure.
- `tests/e2e/invidious-browser.spec.js:699,763` — E2E tests assert the `All` tab exists/counts it and click it.
- `package.json` — no build step exists to refresh a static Invidious instances list.

## Root Cause Hypothesis

The "All" tab is an explicit UI feature in `renderResults()` (adds an `All` tab and uses `activeTabIndex === -1` as a combined/default view). Instance loading has a single remote dependency (`api.invidious.io`) with no local fallback data; when that request fails (availability/CORS/rate-limit/schema change), `loadInstances()` moves to an unrecoverable empty error state. Confidence: high for the All-tab cause (direct code). Medium-high for instance loading (code shows single-point remote dependency; actual runtime failure reason not observed in this environment).

## Proposed Remediation

**Preferred**:
1. Remove the `All` tab from `renderResults()` and remove/avoid the `activeTabIndex === -1` "combined" UI state for search tabs. Default to the first available tab (`0`) when tabs exist; when a tab is closed, select the next existing tab (already handled by `closeTabByKey`) or show no-tab/idle state. Keep trending as its own non-tab mode.
2. Add a static fallback instances module/data file (e.g. `src/assets/js/lib/invidious-instances.static.js` or JSON fetched as an asset) containing normalized HTTPS instances sourced from the Invidious instances listing. On init, render the static list immediately (or as fallback) so the selector is usable; then attempt dynamic `fetchInstances()` on page load and, on success, replace the list with the fresh normalized instances while preserving the selected host when possible.
3. Add a build/update script (e.g. `scripts/update-invidious-instances.mjs`) that fetches the instances listing from the chosen source, normalizes/filters it, and writes the static list file; wire it as an npm script (and optionally document running it during build/release).

**Alternatives**:
- Keep `All` but hide it only visually — rejected; user requested no All tab.
- Bundle static instances as a generated JSON asset loaded via `fetch()` — workable, but a JS module keeps it simple for the static-first render path.

**Files likely to change**:
- `src/assets/js/playlist-builder.js`
- `src/assets/js/lib/invidious.js`
- `src/assets/js/lib/invidious-instances.static.*` (new)
- `scripts/update-invidious-instances.*` (new)
- `package.json`
- `tests/e2e/invidious-browser.spec.js`
- `tests/unit/*invidious*.test.mjs` (new/updated as needed)

**Tests to add or update**:
- E2E: no "All" tab is rendered when multiple search terms exist; first term tab is selected by default; closing a tab selects remaining tab.
- E2E/unit: static instances populate selector when dynamic load fails; dynamic load replaces static list when it succeeds.
- Unit: normalization/selection works for static instance data shape.

## Risks & Considerations

- Removing the `All` tab changes tab-selection behavior and existing E2E tests that click `All`.
- Static instance lists go stale; the build step and runtime refresh reduce but do not eliminate this.
- Dynamic refresh must not clobber a working user-selected host; CORS may still block api.invidious.io in browsers, making the static fallback important.
- The source "site" for instances must be confirmed (see Open Questions) to avoid scraping the wrong data.

## Open Questions

- [NEEDS CLARIFICATION: Which "site" should be used for the static list and build-step refresh — `https://api.invidious.io/instances.json` (API) or another Invidious instance directory page?]
- [NEEDS CLARIFICATION: Should the static list be committed as generated data and refreshed manually via script, or also run automatically as part of `npm run build`?]
