# Bug Assessment: Playlist UI Behavior and Button Label Fixes

- **Slug**: playlist-ui-behavior-fixes
- **Created**: 2027-01-01
- **Source**: pasted text
- **Verdict**: valid
- **Severity**: medium

## Report (verbatim or summarized)

> When playlist entry search button is click it should jump to results tab
>
> When an invidious instance is know to be problematic it should automatically change to next available in the combo selection
>
> In the playlist entry remove button the icon should ressamble a recycle bin
>
> Clear playlist button is full width in his container, thus should always show its text
>
> Copy message button is almost full width thus should always show text
>
> The buttons “copiar link da playlist” e “abrir no YouTube”  are half container width thus should show a short text when small screen

## Symptom

Several playlist/Invidious UI behaviors are mismatched: clicking an entry Search button opens/selects a results tab but does not move the user to the results area; failed Invidious instances do not auto-switch to another instance; the entry Remove icon is an "X" instead of a recycle-bin style; and responsive button-label rules hide text for buttons that should remain readable (full-width Clear/Copy message should always show text; half-width Copy playlist link / Open on YouTube should show short text on small screens). Expected: search jumps to results, problematic instances auto-advance to next available, remove uses a bin icon, and the named buttons keep readable labels at small widths.

## Reproduction

1. Open `/tools/playlist-builder/` with a long page/scroll position and click a playlist entry Search button: the result tab is selected but the viewport does not jump to the Invidious results area.
2. Select an Invidious instance that fails for search/trending (network/CORS/upstream error): UI shows an error but keeps the same instance selected.
3. Observe playlist entry Remove button icon: it is an X, not a recycle-bin icon.
4. At small screen width (<=40rem), observe Clear playlist and Copy message buttons: labels are hidden by `.has-icon` responsive rule even though buttons are wide.
5. At small screen width, observe "Copiar link da playlist" / "Abrir no YouTube" (Copy playlist link / Open on YouTube): labels are hidden, leaving icon-only controls where short text is desired.

## Suspected Code Paths

- `src/assets/js/playlist-builder.js:108-130` — `openEntrySearch()` selects/creates tab and renders results but does not scroll/focus `#video-results` / embedded results panel.
- `src/assets/js/playlist-builder.js:1024-1105` — `runBrowse()` handles fetch errors by setting error status only; no instance failover/switch logic.
- `src/assets/js/playlist-builder.js:1110-1135` / `517-560` — host-change handling and `loadInstances()` manage selection but do not mark instances problematic or auto-advance on runtime failures.
- `src/assets/js/playlist-builder.js:23-31` — `ICONS.remove` is an X glyph (`M4 4l8 8M12 4 4 12`).
- `src/assets/css/theme.css:208-263` — `.has-icon .button-label` hides labels on small screens and shows tooltip on hover/focus.
- `src/assets/css/playlist-builder.css:120-133` — `.form-actions .button` becomes full-width/flexible on small screens.
- `src/tools/playlist-builder.njk:39-71` — Clear playlist / Copy playlist link / Open on YouTube / Copy message button markup uses icon+label pattern and current i18n keys.

## Root Cause Hypothesis

The behaviors are missing rather than regressions: `openEntrySearch()` updates state but lacks a scroll/focus affordance; fetch errors only mutate UI state with no instance-health/failover path; the remove icon constant is the wrong symbol; and responsive label hiding is applied uniformly by `.has-icon` rules with no per-button exception/short-label variant. Confidence: high.

## Proposed Remediation

**Preferred**:
1. In `openEntrySearch()`, after rendering/selecting the tab, scroll the results container (`#embedded-panel` / `#video-results`) into view and move focus appropriately (without stealing focus unexpectedly on initial load).
2. Track failed instance hosts (or detect error in `runBrowse`) and switch `embeddedState.selectedHost` to the next enabled/available option in the select; re-render and retry the current action (search tab / trending) with a guard to avoid infinite loops when all instances fail.
3. Replace `ICONS.remove` with a recycle-bin/trash SVG.
4. Add a button variant/class (e.g. `label-always`) for Clear playlist and Copy message so labels remain visible on small screens; add a short-label mechanism for Copy playlist link / Open on YouTube (e.g. `data-i18n-short` + `.button-label-short` span, with i18n support) and CSS to show short label on small screens instead of icon-only.

**Alternatives**:
- For auto-switch, only switch after N consecutive failures per host — safer but more complex.
- For short labels, hardcode per-language strings in JS — simpler but bypasses i18n resources.

**Files likely to change**:
- `src/assets/js/playlist-builder.js`
- `src/assets/js/lib/i18n.js` (if short-label i18n support is added)
- `src/assets/css/theme.css`
- `src/assets/css/playlist-builder.css`
- `src/tools/playlist-builder.njk`
- `src/assets/i18n/playlist-builder.{en,pt,es}.json`
- `tests/e2e/playlist-builder.spec.js`
- `tests/e2e/invidious-browser.spec.js`

**Tests to add or update**:
- E2E: clicking entry Search scrolls/focuses results area.
- E2E: search/trending failure on selected instance auto-switches to next instance and retries.
- E2E: remove button keeps accessible name and uses bin icon (or at least behavior unchanged); clear/copy-message labels visible at small width; copy/open show short labels at small width.

## Risks & Considerations

- Auto-switching instances can conflict with term-sync and in-flight request cancellation; needs loop protection and clear status messaging.
- Scroll/focus on Search click should not disrupt keyboard/screen-reader flow; use smooth scroll but avoid unexpected focus theft.
- Small-screen label changes must preserve i18n (`en`/`pt`/`es`) and accessible names.
- "Problematic instance" is ambiguous (single failure vs repeated failures vs embed error).

## Open Questions

- [NEEDS CLARIFICATION: Should auto-switch happen on the first request failure, or only after repeated failures/timeouts?]
- [NEEDS CLARIFICATION: Should the UI also mark the failed instance in the combo (e.g. disabled/label note) or just move selection?]
- [NEEDS CLARIFICATION: What exact short labels are preferred for "Copy playlist link" / "Open on YouTube" in English/Portuguese/Spanish?]
