# Bug Verification: Playlist Builder Search-Term, Sharing, and Layout Defects

- **Slug**: playlist-invidious-ui-fixes
- **Tested**: 2027-01-01
- **Assessment**: ./assessment.md
- **Fix**: ./fix.md
- **Result**: verified

## Summary

The reported Playlist Builder/Invidious defects are covered by automated unit and Playwright E2E checks, including the original reproduction patterns (term-replaced-on-add, entry search uses original term, share beside copy message, newline-only parsing, inline result player placement/integration, and tab/auto-close controls). All planned automated checks passed; no manual browser smoke test was performed.

## Checks Performed

| Check | Command / Action | Result | Notes |
|-------|------------------|--------|-------|
| Reproduction (post-fix, automated) | `npx playwright test tests/e2e/playlist-builder.spec.js tests/e2e/invidious-browser.spec.js --reporter=line` | pass | Covered add-result replacing search term, entry Search using original term, share/copy layout controls, inline player/tab flows. 15 passed (invidious) + 5 passed (playlist-builder) in targeted runs; full suite also passed. |
| New / updated tests | `npm run test:unit` | pass | 47 passed, including `splitEntries` newline-only/no-comma case. |
| Regression suite (full) | `npm test` | pass | 47 unit tests passed, 42 Playwright tests passed, Eleventy build completed. |
| Lint / type-check | not configured | not-run | No lint/type-check script configured in `package.json`. |
| Base-path build | `BASE_PATH=/webtools/ npm run build` | pass | Eleventy wrote 3 files. |

## Output Excerpts

```text
# npm run test:unit
ℹ tests 47
ℹ pass 47
ℹ fail 0
ℹ duration_ms 115.031979

# npx playwright test --reporter=line
[42/42] [chromium] › tests/e2e/playlist-builder.spec.js:331:1 › per-entry Play/Stop controls show a hidden YouTube embed and Remove deletes the entry line
  42 passed (5.4s)

# npm run build / BASE_PATH=/webtools/ npm run build
[11ty] Copied 24 Wrote 3 files in 0.08 seconds (v3.2.0)
```

## Residual Risks

- No manual interactive browser smoke test was performed (desktop/mobile visual confirmation of icon-only responsive labels, tooltip/focus behavior on touch, and chip slide appearance was only indirectly covered).
- Icon-only small-screen labels rely on CSS hover/focus behavior; touch "equivalent on hover" is approximated via focus/active and title, not a dedicated tooltip component.
- Original search term is stored in-memory per video ID; it is not persisted across reloads and is not represented in playlist state model.

## Recommendation

Close the bug as verified by automated reproduction and regression coverage. If desired, do a quick manual smoke test at 360px/desktop to confirm icon-only button labels and the 2-position auto-close slide visuals match expectations.
