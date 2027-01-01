# Research: Language Selector Combo Box Matching Theme Colors

## Decision 1: Native select with native-spelling options

- **Decision**: Replace the three header buttons with `<select id="language-select" aria-label="Select language">`
  offering `English`, `Português`, `Español` (values `en`, `pt`, `es`), keeping `?lang=` persistence
  and locale auto-detection unchanged.
- **Rationale**: FR-001/FR-002 and the assumption of a native combo box; built-in keyboard support.

## Decision 2: Theme-matched styling

- **Decision**: Style the select with `var(--color-surface)`, `var(--color-text)`,
  `var(--color-border)`, `var(--color-accent)` focus ring, and `option` colors from the same tokens
  so closed, focused, and open states match light/dark and page-scoped palettes.
- **Rationale**: FR-005/FR-008, constitution III.
