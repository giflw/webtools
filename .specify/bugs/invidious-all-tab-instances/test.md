# Bug Verification: Invidious "All" Tab and Instance Loading

- **Slug**: invidious-all-tab-instances
- **Tested**: 2027-01-01
- **Assessment**: ./assessment.md
- **Fix**: ./fix.md
- **Result**: verified

## Summary

The reported issues are covered by automated Playwright E2E checks: no "All" tab is rendered for multiple search-term tabs, and the instance selector falls back to a built-in static list when dynamic refresh fails/returns empty while allowing retry to recover the dynamic list. Full regression suite passed. No manual browser smoke test was performed.

## Checks Performed

| Check | Command / Action | Result | Notes |
|-------|------------------|--------|-------|
| Reproduction (post-fix, automated) | `npx playwright test tests/e2e/invidious-browser.spec.js --reporter=line` | pass | Covers no-All-tab tab rendering and static-fallback + retry-recovery for instance loading. 15 passed. |
| New / updated tests | `npx playwright test tests/e2e/invidious-browser.spec.js --reporter=line` | pass | Updated invidious-browser E2E expectations for removed All tab and static fallback behavior. |
| Regression suite | `npx playwright test --reporter=line` | pass | 42 passed (full Playwright suite). |
| Unit tests | `npm run test:unit` | pass | 47 passed. |
| Lint / type-check | not configured | not-run | No lint/type-check script configured in `package.json`. |

## Output Excerpts

```text
# npm run test:unit
ℹ tests 47
ℹ pass 47
ℹ fail 0

# npx playwright test tests/e2e/invidious-browser.spec.js --reporter=line
  15 passed (5.4s)

# npx playwright test --reporter=line
  42 passed (6.4s)
```

## Residual Risks

- No manual browser smoke test was performed against real Invidious instances/network conditions.
- The committed static instance list is a seeded fallback (API not reachable in this environment); it may become stale until refreshed with `npm run update:invidious-instances`.
- Dynamic instance refresh still depends on `api.invidious.io` availability/CORS in the browser; fallback keeps the selector usable but does not guarantee a working instance.

## Recommendation

Close the bug as verified by automated reproduction and regression coverage. Refresh the static instance list in a network-enabled environment (`npm run update:invidious-instances`) and optionally smoke-test with a real Invidious instance.
