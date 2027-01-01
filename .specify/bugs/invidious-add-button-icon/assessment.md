# Bug Assessment: Invidious Result Add Button Label Visibility

- **Slug**: invidious-add-button-icon
- **Created**: 2027-01-01
- **Source**: pasted text
- **Verdict**: valid
- **Severity**: low

## Report (verbatim or summarized)

> inviduous entry result +/add button should show only + sign, text should be only on hover (and equivalent on mobile)

## Symptom

The Invidious result add button shows both the plus icon and the visible "Add" text label on normal/desktop widths. Expected: the button shows only the "+" icon by default; the text label appears only on hover (and an equivalent interaction on mobile, such as focus/tap/tooltip).

## Reproduction

1. Open `/tools/playlist-builder/` and search for a term to show Invidious results.
2. Observe the add button on a result row: it displays the plus icon and the text "Add" at desktop widths.
3. Expected: only the plus icon is visible; "Add" text appears on hover/focus.

## Suspected Code Paths

- `src/assets/js/playlist-builder.js:921-927` — result add button is created with `setButtonContent(addButton, "add", "Add")`, which adds `.button-icon` and `.button-label` ("Add") and the `has-icon` class.
- `src/assets/css/theme.css:208-263` — `.has-icon .button-label` is visible by default and only hidden (with hover/focus tooltip behavior) inside `@media (max-width: 40rem)`.
- `src/assets/css/playlist-builder.css:413-437` — `.result-add-button` styles the add control but does not force icon-only label behavior.

## Root Cause Hypothesis

The add button uses the generic icon+label pattern (`setButtonContent`/`.has-icon`), which intentionally shows labels on desktop and only collapses to icon+tooltip on small screens. The report requests this specific button to be icon-only at all sizes. Confidence: high.

## Proposed Remediation

**Preferred**: Add an icon-only/tooltip-always variant for this button (e.g. `icon-only-tooltip` class) and CSS that visually hides `.button-label` at all sizes while showing it as a tooltip on `:hover`, `:focus-visible`, `:focus`, and `:active` (mobile equivalent). Apply the class to the result add button only (or reuse if other controls need it later). Keep `aria-label`/`title` for accessibility.

**Alternatives**:
- Remove the visible label entirely and rely only on `title`/`aria-label` — simpler but gives weaker visible affordance on hover and inconsistent with existing icon-label pattern.

**Files likely to change**:
- `src/assets/js/playlist-builder.js`
- `src/assets/css/theme.css` (or `src/assets/css/playlist-builder.css`)
- `tests/e2e/invidious-browser.spec.js` (only if selectors/text assumptions break)

**Tests to add or update**:
- E2E: add-button remains discoverable by accessible name (`Add <videoId> to playlist`) and visually shows only icon by default (label not visible) while exposing text on hover/focus.

## Risks & Considerations

- Must preserve accessible name for screen readers (`aria-label` already present).
- Tooltip behavior on touch devices is limited; focus/active/title provide the mobile equivalent.
- Avoid changing other icon buttons globally.

## Open Questions

- [NEEDS CLARIFICATION: Should the tooltip show "Add" or "Add to playlist"?]
