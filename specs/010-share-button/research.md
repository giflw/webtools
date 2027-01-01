# Research: Share Button with Copy, WhatsApp, Telegram, and Email

## Decision 1: Video-title message from known titles with ID/text fallback

- **Decision**: Maintain an in-memory map from `videoId` to video title, populated whenever a
  result is selected or added from Invidious. Build the displayed and shared message with the
  existing `createMessage(titles, playlistUrl)` helper (each line separated by `\n`, then a
  blank line and the playlist link). For entries whose title is unknown, use the video ID or
  original entry text as the line.
- **Rationale**: Follows the clarified FR-002/Option A without extra third-party requests,
  preserving privacy and static-only operation while keeping exact round-trip message format.
- **Alternatives considered**:
  - Fetch titles on demand from an external metadata endpoint: rejected by the clarification
    (no extra external lookup).
  - Omit entries without known titles: rejected because the message would not reflect the
    playlist.

## Decision 2: Accessible Share disclosure with four options

- **Decision**: Add a `<button aria-expanded aria-controls>` Share control next to the generated
  link/message revealing a menu with **Copy**, **WhatsApp**, **Telegram**, and **Email**; Escape
  closes the menu and returns focus; options are localized via `playlist-builder.<lang>.json`.
- **Rationale**: Matches the accessible disclosure pattern in the spec assumptions and keeps
  the menu compact on mobile widths.
- **Alternatives considered**: Four always-visible icon buttons: rejected because the request
  asks for a single Share button that shows options.

## Decision 3: Encoded external share targets and clipboard fallback

- **Decision**: Copy uses the existing clipboard helper with a selectable-text fallback and ARIA
  live status. External targets: `https://wa.me/?text=<encoded message>`,
  `https://t.me/share/url?text=<encoded message>`, and
  `mailto:?subject=<encoded subject>&body=<encoded message>`, opened via
  `window.open(url, "_blank", "noopener,noreferrer")` with a pop-up-blocked status fallback;
  no share target is offered when the message is empty.
- **Rationale**: Standard public share endpoints with no backend or analytics; respects
  constitution I and V.
- **Alternatives considered**: A project-owned redirect/share endpoint: rejected (no backend).

## Decision 4: Remove the standalone Invidious search input

- **Decision**: Remove `#invidious-search-form` (search textarea and Search button) and its
  listeners from `src/tools/playlist-builder.njk` and `src/assets/js/playlist-builder.js`, while
  keeping automatic per-unrecognized-line `runTermSearches`, result tabs, per-result **+**
  buttons, and trending browsing.
- **Rationale**: The clarified additional scope states search is driven from the playlist entry
  list; removing the duplicate input reduces UI clutter and test coupling.
- **Alternatives considered**: Hiding the form but keeping listeners: rejected as dead code.

## Dependencies and integration

- Reuses `createMessage` in `src/assets/js/lib/message.js`, existing clipboard helper in
  `playlist-builder.js`, existing Invidious term-sync machinery, and existing per-tool
  translation JSON files. No new runtime dependencies.
