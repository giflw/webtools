# Research: Playlist Entry Controls and Invidious Block Cleanup

## Decision 1: Remove only the "Current video" panel

- **Decision**: Remove `#current-video-panel` (label, add-current-video button, open-current-video
  link, embedded status); keep `#player-frame-wrap`, `#player-status`, and `#player-warning` inside
  "Discover with Invidious". Add a full-width disclaimer at the bottom of the Invidious block.
- **Rationale**: Clarification Q1 = B; per-result **+** buttons remain the add-to-playlist path.

## Decision 2: Inline YouTube embed player below the entries input

- **Decision**: Render a list of valid playlist entries (in first-occurrence order) below the
  entries textarea, each with a **Remove** button and a **Play** button (toggling to **Stop** when
  active). Directly below the input/list, a hidden player shows
  `https://www.youtube.com/embed/<videoId>?autoplay=1` in an iframe when Play is pressed, and is
  cleared (`src=""`, hidden) when Stop or Remove of the playing entry occurs.
- **Rationale**: Clarification Q2 = B; standard YouTube embed with autoplay, independent of
  Invidious host framing reliability; `VIDEO_ID_PATTERN` validation preserves constitution V.

## Decision 3: Remove button semantics and layout widths

- **Decision**: Remove deletes the entry's line/URL from `#playlist-entries` (normalizing
  line breaks), recomputes the live draft/link/message, and stops playback if that video was
  playing. Tune `.tool-layout` and `.embedded-browser` widths so both blocks and the new controls
  fit without horizontal scrolling at 360–1920 px.
- **Rationale**: Clarification Q3 = A; FR-003/SC-003.
