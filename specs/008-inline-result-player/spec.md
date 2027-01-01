# Feature Specification: Inline Invidious Result Player

**Feature Branch**: `008-inline-result-player`

**Created**: 2027-01-01

**Status**: Draft

**Input**: User description: "open invidious player inside selected search result component bellow icon/description"

## Clarifications

### Session 2027-01-01

- Q: What should happen to the existing separate Invidious player area? → A: Option A - Remove
  the separate player area entirely; the inline player is the only embedded player and
  status/fallback guidance moves into the selected result.
- Q: What should happen to the "Current video" panel and its add-current-video control? → A:
  Option A - Remove the "Current video" panel and add-current-video button; keep per-result
  **+** add buttons.
- Q: Should the inline player auto-play on result selection? → A: Option A - Auto-play
  immediately on result selection.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Play a selected result inline (Priority: P1)

When a visitor selects a video from the Invidious search/browse results, the embedded Invidious
player opens inside that selected result component, directly below its thumbnail/icon and
description, instead of (or in addition to) a separate player area. Selecting a different result
moves the inline player to that result.

**Why this priority**: Keeps the video and its source result together, reducing eye movement and
making it immediately clear which search result is playing.

**Independent Test**: Load mocked Invidious results with two videos, select the first and verify
its inline player appears below its thumbnail and description; select the second and verify the
player moves into the second result; clear the selection and verify the player disappears.

**Acceptance Scenarios**:

1. **Given** Invidious results are displayed, **When** the visitor selects a result, **Then**
   an embedded Invidious player is shown inside that selected result component directly below
   its thumbnail/icon and description.
2. **Given** one result has an inline player, **When** the visitor selects another result,
   **Then** the inline player moves to the newly selected result and the previous result no
   longer contains a player.
3. **Given** no result is selected or the selection is cleared, **When** the results render,
   **Then** no inline player is shown.
4. **Given** the selected Invidious instance blocks embedding or fails playback, **When** the
   inline player cannot load, **Then** clear fallback guidance appears inside the selected
   result component with a way to open the video on YouTube or choose another instance, while
   the rest of the tool remains usable.

---

### Edge Cases

- Very long result titles or many results: inline players remain aligned below their own
  icon/description without horizontal scrolling at 360 px and 1920 px.
- Host switching while a result is selected: stale inline playback is cleared or restarted on
  the new host without leaving a broken frame in the old result.
- Tab switching between multiple unrecognized-line search terms: inline player state follows
  the selected video only and is not duplicated across result tabs.
- Result without a thumbnail: inline player still appears below the description with the
  placeholder icon/description area.
- Keyboard operation: selecting a result and interacting with the inline player/fallback
  controls is reachable by keyboard with visible focus.
- Localization: any new labels or fallback text have English, Portuguese, and Spanish
  translations in the existing per-tool JSON resources.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Selecting a search/browse result MUST display the embedded Invidious player inside
  that selected result component, directly below its thumbnail/icon and description.
- **FR-002**: The existing separate Invidious player area (frame, placeholder, and status/note)
  MUST be removed; the inline player is the only embedded player in "Discover with Invidious".
- **FR-003**: At most one result component MAY contain an inline player at a time; selecting
  another result MUST move the player, and clearing selection MUST hide it.
- **FR-004**: The "Current video" panel and its add-current-video button MUST be removed;
  per-result **+** add buttons remain the way to add a video to the playlist.
- **FR-005**: The inline player MUST auto-play immediately when a result is selected.
- **FR-006**: Fallback guidance for blocked or failed embedding MUST remain available inside
  the selected result component, including a way to open the video on YouTube or choose another
  instance.
- **FR-007**: Result selection, inline playback, and any new controls MUST be keyboard
  operable, labelled, and responsive from 360 px through 1920 px, with translations for `en`,
  `pt`, and `es`.
- **FR-008**: Existing behaviors—live playlist link generation, automatic per-unrecognized-line
  searches, manual add-to-playlist, clipboard/message, and WCAG 2.1 AA contrast—MUST NOT
  regress.

### Key Entities

- **Inline result player**: The embedded Invidious player rendered inside the selected result
  component below its thumbnail/icon and description; tied to one selected video identifier and
  selected host.
- **Selected result**: The result component currently active, indicated visually and for
  assistive technology, owning the inline player and fallback guidance.
- **Player fallback guidance**: Message and actions shown inside the selected result when
  embedding or playback is unavailable.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Within 2 seconds of selecting a result, the embedded player appears inside that
  result below its icon/description, and no other result contains a player.
- **SC-002**: Switching results moves the single inline player to the new result; clearing the
  selection hides the player without stale frames.
- **SC-003**: All existing and updated verification passes with no regressions, no horizontal
  scrolling at 360–1920 px, and keyboard accessibility and WCAG 2.1 AA contrast preserved in
  all supported languages.
- **SC-004**: When embedding is blocked or errors occur, the selected result shows clear
  fallback guidance within 5 seconds and the rest of the tool remains usable.

## Assumptions

- The inline player uses the selected public Invidious instance's embed URL pattern, consistent
  with the existing embedded player.
- Player, selection, and fallback state are session-only and kept in memory; no storage,
  backend, analytics, or secrets are introduced.
- This feature complements the planned removal of the "Current video" panel in
  `specs/006-playlist-entry-controls/`; resolved choices here take precedence for the result
  player layout.
