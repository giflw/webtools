# Bug Verification: Playlist UI Behavior and Button Label Fixes

- **Slug**: playlist-ui-behavior-fixes
- **Tested**: 2027-01-01
- **Assessment**: ./assessment.md
- **Fix**: ./fix.md
- **Result**: partial

## Summary

Automated regression suites pass after the fixes (search jump, auto-switch on failed automatic search, remove icon, label-always/short-label button variants). The report's UI/interaction reproductions were not manually smoke-tested in a browser (scroll-to-results, real instance failover, icon appearance, small-screen label behavior).

## Checks Performed

| Check | Command / Action | Result | Notes |
|-------|------------------|--------|-------|
| Reproduction (post-fix) | Manual browser checks for all 6 reported behaviors | not-run | No manual browser session performed. |
| New / updated tests | `npx playwright test --reporter=line` | pass | Updated one Invidious E2E to match auto-switch behavior; existing flows pass. |
| Regression suite | `npx playwright test --reporter=line` | pass | 40 passed. |
| Unit tests | `npm run test:unit` | pass | 47 passed. |
| Lint / type-check | not configured | not-run | No lint/type-check script configured in `package.json`. |

## Output Excerpts

```text
# npm run test:unit
ℹ tests 47
ℹ pass 47
ℹ fail 0

# npx playwright test --reporter=line
  40 passed (6.1s)
```

## Residual Risks

- No manual confirmation of scroll-to-results on entry Search click.
- Auto-switch was validated by updated mocked E2E, not against real failing Invidious instances.
- Small-screen label visibility (always-show/short-label) and recycle-bin icon appearance were not visually smoke-tested.

## Recommendation

Do a quick manual smoke test on desktop and ~360px mobile width covering: entry Search jumps to results, instance auto-switch on failure, recycle-bin icon, Clear/Copy message labels always visible, Copy link/Open short labels on small screens. If confirmed, mark as verified.
