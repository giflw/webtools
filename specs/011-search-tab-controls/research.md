# Research: Search Tab Controls and Per-Entry Re-Search

## Decision 1: Tab identity and close semantics

- **Decision**: Normalize keys as `query.trim().toLowerCase()`. Each tab gets a sibling close
  button (`.tab-close-button`, `aria-label="Close <term> tab"`) preserving the tab button's
  accessible name. Closing discards the tab and cached results (Q1 = A), aborts in-flight
  requests, and selects the next tab or default view.
- **Rationale**: Q1 = A; consistent with existing `runTermSearches` tab structure.

## Decision 2: Auto-close chip toggle (default enabled)

- **Decision**: Session-only boolean `autoCloseEnabled = true` with a chip-style
  `aria-pressed` toggle. When enabled, adding a result from a tab closes only that tab; when
  disabled, tabs stay open.
- **Rationale**: Matches spec and constitution I.

## Decision 3: Per-entry search button

- **Decision**: Term is the entry's raw text/video ID (Q2 = B). Matching tab selected without
  re-searching; otherwise a new tab is created and searched on the selected host.
- **Rationale**: Q2 = B; avoids duplicate tabs and redundant requests.
