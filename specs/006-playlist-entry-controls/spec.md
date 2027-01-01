# Feature Specification: Playlist Entry Controls and Invidious Block Cleanup

**Feature Branch**: `006-playlist-entry-controls`

**Created**: 2027-01-01

**Status**: Draft

**Input**: User description: "remove current video block from inside invidious and put disclaimer on bottom of invidious block (full width)

review blocks width to better accommodate behaviors and components

add to each entry on playlist link list a button to remove and a button to play it. Play it embedded direct bellow list entries input. keep it hidden if not playing. Play button became stop button after pressed. Play shows embedded player and auto play. Stop hides it and stop media."

## Clarifications

### Session 2027-01-01

- Q: Which parts of the current-video/player area should be removed and what remains in the Invidious block? → A: Option B - Remove only the "Current video" panel; keep the embedded player inside Invidious.
- Q: Which service should embed and auto-play the selected playlist entry below the entries input? → A: Option B - Standard YouTube embed (`youtube.com/embed/<id>`).
- Q: What should happen to the playlist input and live link when a visitor removes an entry? → A: Option A - Remove that entry from the playlist input text and update the live link/message.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Clean up the Invidious block and tune block widths (Priority: P1)

The "Discover with Invidious" block no longer contains the "Current video" block, shows a
disclaimer across its full width at the bottom, and the overall block widths are reviewed so
all behaviors and components fit comfortably on mobile and desktop.

**Why this priority**: Removing the duplicated current-video area simplifies the discovery
flow and makes room for the new per-entry playback controls.

**Independent Test**: Open the playlist builder, confirm the "Current video" block is absent
from "Discover with Invidious" and the disclaimer spans the full width at the bottom of that
block, and verify no horizontal scrolling at 360 px and 1920 px.

**Acceptance Scenarios**:

1. **Given** the playlist builder page is open, **When** the visitor views "Discover with
   Invidious", **Then** the "Current video" panel is not inside it, the results list and
   embedded player remain, and a full-width disclaimer appears at the bottom of the Invidious
   block.
2. **Given** the page is viewed at any width from 360 px through 1920 px, **When** the blocks
   render, **Then** all controls and components fit without horizontal scrolling and remain
   keyboard operable.

---

### User Story 2 - Remove and play individual playlist entries (Priority: P1)

Each entry in the playlist entry list has a **Remove** button and a **Play** button. The
embedded player sits directly below the playlist entries input and is hidden whenever nothing
is playing. Pressing **Play** for an entry shows the embedded player and starts playback of
that video automatically, and changes that entry's button to **Stop**. Pressing **Stop** hides
the player and stops the media.

**Why this priority**: Lets visitors manage their playlist entry by entry and preview any entry
in place without leaving the page.

**Independent Test**: Enter two valid YouTube entries, verify each has Remove and Play
buttons; press Play on one, verify the hidden player appears below the entries input and
auto-plays that video while its button becomes Stop; press Stop and verify the player hides
and playback stops; press Remove on an entry and verify the entry and live playlist link update.

**Acceptance Scenarios**:

1. **Given** one or more entries appear in the playlist entry list, **When** the list renders,
   **Then** every entry shows a **Remove** button and a **Play** button, and the embedded
   player below the entries input is hidden.
2. **Given** an entry's **Play** button is pressed, **When** playback starts, **Then** the
   embedded player appears directly below the entries input, auto-plays that entry's video,
   and that entry's button becomes **Stop**.
3. **Given** an entry is currently playing, **When** its **Stop** button is pressed, **Then**
   the embedded player is hidden, media playback stops, and the button becomes **Play** again.
4. **Given** an entry is currently playing, **When** another entry's **Play** button is
   pressed, **Then** playback switches to the new entry and only one player is shown.
5. **Given** an entry's **Remove** button is pressed, **When** the entry is removed, **Then**
   that entry's line is removed from the playlist input text and the live playlist link and
   message update accordingly.

---

### Edge Cases

- No entries yet: no entry buttons are shown and the embedded player below the input stays
  hidden.
- Removing the currently playing entry: playback stops and the player hides.
- Duplicate videos in the input: remove/play controls act on the specific entry shown in the
  list without wrongly hiding controls for other entries.
- Very long entry titles or many entries: buttons and the player remain usable without
  horizontal scrolling.
- Embedded playback blocked or unavailable: a clear fallback message is shown while the rest
  of the tool remains usable.
- Reordering or editing the input while playing: playback state stays consistent with the
  remaining entries and never points to a removed video.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The "Current video" panel (current-video label, "Add current video" button,
  "Open current video" link, and embedded status) MUST be removed from inside "Discover with
  Invidious"; the results list and embedded player MUST remain.
- **FR-002**: A disclaimer MUST be displayed at the bottom of the "Discover with Invidious"
  block, spanning the full width of that block.
- **FR-003**: The widths of the "Build your playlist" and "Discover with Invidious" blocks
  MUST be reviewed and adjusted so all behaviors and components fit without horizontal
  scrolling from 360 px through 1920 px.
- **FR-004**: Each entry in the playlist entry list MUST have a **Remove** button and a
  **Play** button with accessible labels.
- **FR-005**: An embedded player MUST be placed directly below the playlist entries input,
  MUST be hidden when nothing is playing, MUST appear and auto-play the selected entry when
  **Play** is pressed, and MUST switch that entry's button to **Stop**.
- **FR-006**: Pressing **Stop** MUST hide the embedded player, stop media playback, and
  restore the entry's **Play** button; pressing **Play** on a different entry MUST switch
  playback to that entry.
- **FR-007**: Pressing **Remove** on an entry MUST remove that entry's line from the playlist
  input text and update the live playlist link and message accordingly.
- **FR-008**: The embedded player for playlist entries MUST use the standard YouTube embed
  URL (`youtube.com/embed/<videoId>`) and auto-play independently of the selected Invidious
  host.
- **FR-009**: Live playlist link, message, Invidious term searches, and accessible status
  announcements MUST remain consistent after entry removal or playback start/stop.

### Key Entities

- **Playlist entry item**: A displayed entry in the playlist list with its video identifier,
  display label, **Remove** control, and **Play**/**Stop** control.
- **Inline playback state**: The currently playing video identifier and whether the embedded
  player below the entries input is visible; empty when stopped.
- **Invidious disclaimer**: Full-width notice shown at the bottom of the "Discover with
  Invidious" block explaining third-party instance limitations.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of displayed playlist entries provide working **Remove** and **Play**
  controls; pressing **Play** shows the hidden player below the input and begins playback of
  that entry within 2 seconds, changing the button to **Stop**, and pressing **Stop** hides the
  player and stops media.
- **SC-002**: The "Current video" panel is absent from "Discover with Invidious" while the
  results list and embedded player remain, and its disclaimer spans the full width of that
  block at the bottom.
- **SC-003**: No horizontal scrolling occurs at viewport widths from 360 px through 1920 px,
  and all controls remain keyboard operable with visible labels.
- **SC-004**: Live playlist link, message, and Invidious per-term search behavior have zero
  regressions; all existing and updated verification passes.

## Assumptions

- The disclaimer explains that public Invidious instances are third-party services that may
  be unavailable or block embedded playback, and that visitors can choose another host or
  open a video on YouTube.
- Entry list, live playlist link, and playback state are session-only and kept in memory; no
  storage, backend, analytics, or secrets are introduced.
- Recognized YouTube link formats, deduplication, and automatic per-unrecognized-line
  Invidious searches from the previous feature remain unchanged unless explicitly changed
  here.
- The Invidious results player remains for videos selected from search results; the separate
  inline player below the playlist entries input is dedicated to playlist entries and uses
  YouTube's standard embed player.
