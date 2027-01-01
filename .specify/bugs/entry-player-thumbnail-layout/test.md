# Bug Verification: Playlist Entry Player and Thumbnail Layout

- **Slug**: entry-player-thumbnail-layout
- **Tested**: 2027-01-01
- **Assessment**: ./assessment.md
- **Fix**: ./fix.md
- **Result**: verified

## Summary

The reported layout issue is covered by automated Playwright E2E checks: each playlist entry renders a thumbnail to the left of its label, and Play/Stop renders the YouTube iframe inside the active entry box (below the row) rather than in a global player outside the list. Full regression suite passed. No manual browser smoke test was performed.

## Checks Performed

| Check | Command / Action | Result | Notes |
|-------|------------------|--------|-------|
| Reproduction (post-fix, automated) | `npx playwright test tests/e2e/playlist-builder.spec.js --reporter=line` | pass | Covers thumbnail placement and inline per-entry player/Stop/Remove behavior. 7 passed. |
| New / updated tests | `npx playwright test tests/e2e/playlist-builder.spec.js --reporter=line` | pass | Updated per-entry Play/Stop/Remove E2E asserts inline iframe inside active entry and thumbnail left of text. |
| Regression suite | `npx playwright test --reporter=line` | pass | 42 passed (full Playwright suite). |
| Unit tests | `npm run test:unit` | pass | 47 passed. |
| Lint / type-check | not configured | not-run | No lint/type-check script configured in `package.json`. |

## Output Excerpts

```text
# npm run test:unit
ℹ tests 47
ℹ pass 47
ℹ fail 0

# npx playwright test tests/e2e/playlist-builder.spec.js --reporter=line
  7 passed (2.8s)

# npx playwright test --reporter=line
  42 passed (6.3s)
```

## Residual Risks

- No manual browser smoke test was performed for small-screen wrapping (360px) or visual thumbnail alignment.
- Thumbnails load from `i.ytimg.com` (third-party request) by design; no Invidious-thumbnail fallback is used.

## Recommendation

Close the bug as verified by automated reproduction and regression coverage. Optionally do a quick 360px/desktop smoke test to confirm thumbnail/text/button wrapping.
