# Research: Live Playlist Generation and Automatic Invidious Discovery

## Decision 1: Live draft derivation replaces the generate button

- **Decision**: Call the existing `derivePlaylistDraft`/`renderPlaylist` path on every title and
  entries `input` event, with validation errors shown live; remove the "Generate playlist"
  button and the `hasAttemptedGenerate` gate for live input.
- **Rationale**: Reuses the existing pure state derivation (`playlist-state.js`) and guarantees
  the link stays consistent with current inputs within 1 second (FR-001, FR-005, SC-001).
- **Alternatives considered**:
  - Debounced link derivation only: rejected because validation and error/duplicate summaries
    must also stay in sync live.
  - Keep a hidden generate button: rejected because no button click is required and dead
    controls add confusion.

## Decision 2: Consolidate blocks into "Build your playlist" plus always-open discovery

- **Decision**: Move the generated link input, copy/open controls, and the message + copy-message
  control into the "Build your playlist" panel; delete the "Generated playlist" panel and its
  iframe preview controls; move "Discover with Invidious" into the second block position and
  remove the "Browse YouTube" toggle so the discovery panel is visible from page load.
- **Rationale**: Implements the clarified FR-002, FR-003, FR-004, and FR-006 decisions with no
  dangling controls or broken states.
- **Alternatives considered**: Keeping the iframe preview or manual toggle: rejected by the
  clarification (option B for Q1 and Q2).

## Decision 3: Unrecognized lines become per-term Invidious searches with manual selection

- **Decision**: Derive search terms from `draft.invalidEntries` (non-blank lines that are not
  recognized YouTube links or IDs), debounce term changes (~500 ms), abort in-flight requests
  on change, and run the existing multi-tab `runBrowse("search", term, tab)` for each term once
  a host is loaded. Show results per term and keep manual result selection/addition; never
  auto-add. Use the same derived terms for `createMessage` so the message remains search terms
  line by line followed by a blank line and the playlist link.
- **Rationale**: Reuses the existing multi-line search-tab and safe DOM rendering machinery,
  avoids request storms on every keystroke, and respects the clarification (Q3 = A) and
  FR-007–FR-009.
- **Alternatives considered**:
  - Auto-add the top result per term: rejected by the clarification (risk of unintended videos).
  - Searching immediately on every keystroke: rejected because it causes request storms and
    stale responses.

## Decision 4: No new external interfaces

- **Decision**: No new APIs, endpoints, or external services are introduced; Invidious still
  uses the official public instances list and selected host.
- **Rationale**: Feature is a UI/behavior restructuring of an existing static tool.
- **Alternatives considered**: None.

## Dependencies and integration

- Reuses existing modules: `src/assets/js/lib/youtube.js`, `src/assets/js/lib/playlist-state.js`,
  `src/assets/js/lib/invidious.js`, `src/assets/js/lib/message.js`.
- Existing E2E specs must be updated first (constitution IV) because they assert the removed
  generate button, "Generated playlist" block, and toggle behavior.
