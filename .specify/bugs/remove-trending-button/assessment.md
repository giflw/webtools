# Bug Assessment: Remove Trending Videos Button

- **Slug**: remove-trending-button
- **Created**: 2027-01-01
- **Source**: pasted text
- **Verdict**: valid
- **Severity**: low

## Report (verbatim or summarized)

> Trending videos button should be removed

## Symptom

The Invidious discovery panel shows a "Browse trending" / trending button and related trending UI copy. Expected: the trending videos button is removed from the UI.

## Reproduction

1. Open `/tools/playlist-builder/`.
2. Observe the "Browse trending" button in the Invidious controls.
3. Expected per report: this button should not be present.

## Suspected Code Paths

- `src/tools/playlist-builder.njk:109` — renders the `#trending-button` ("Browse trending").
- `src/tools/playlist-builder.njk:86,118` — help/status copy mentions trending.
- `src/assets/js/playlist-builder.js:136,455,1200-1209` — selects trending button, toggles disabled state, and binds click handler to `runBrowse("trending")`.
- `src/assets/js/playlist-builder.js:839-862,1039,1120,1208-1210` — trending-specific status/retry/runBrowse branches.
- `tests/e2e/invidious-browser.spec.js:320,471,478,498` — E2E tests click/assert Browse/Retry trending.

## Root Cause Hypothesis

Trending is an implemented feature, not an accidental regression. The report requests feature removal from the visible UI. Confidence: high.

## Proposed Remediation

**Preferred**: Remove the trending button from the template and remove/adjust JS handlers and button-specific state. Decide whether to keep or remove underlying trending code paths; simplest is remove button and dead handler references, and update copy/tests. If trending behavior is no longer desired at all, remove related status/retry branches and tests.

**Alternatives**:
- Hide the button with CSS only — leaves dead code and confusing behavior.

**Files likely to change**:
- `src/tools/playlist-builder.njk`
- `src/assets/js/playlist-builder.js`
- `src/assets/i18n/playlist-builder.{en,pt,es}.json` (if trending labels/copy are removed)
- `tests/e2e/invidious-browser.spec.js`

**Tests to add or update**:
- Update/remove E2E tests that depend on Browse trending / Retry trending.
- Add/assert absence of trending button if coverage is desired.

## Risks & Considerations

- Removing trending may leave unreachable code or stale copy.
- Existing tests explicitly cover trending; they must be updated consistently with the product decision.
- If users relied on trending discovery, this is a behavior removal (confirmed by report).

## Open Questions

- [NEEDS CLARIFICATION: Should only the button be removed, or should all trending code/copy be removed too?]
