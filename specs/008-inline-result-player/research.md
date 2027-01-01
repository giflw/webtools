# Research: Inline Invidious Result Player

## Decision 1: Inline player inside selected result component

- **Decision**: Render the player inside the selected `<li class="video-result">` directly after
  its thumbnail/title/author block (`renderResults()`), using
  `${buildEmbedUrl(host, videoId)}?autoplay=1` so playback starts on selection (Q3 = A).
  At most one result contains a player; selecting another result moves it.
- **Rationale**: Q1 = A / Q2 = A; per-result **+** buttons remain the add-to-playlist path.

## Decision 2: Fallback guidance inside selected result

- **Decision**: On player timeout or error, show fallback text and an "Open on YouTube" link
  inside the selected result component, driven by `embeddedState.playerStatus`; remove
  `#player-status`, `#player-warning`, `#player-placeholder`, and `#player-frame-wrap`.
- **Rationale**: Keeps all player state colocated with the selected result.
