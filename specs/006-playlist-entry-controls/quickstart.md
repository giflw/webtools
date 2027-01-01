# Quickstart & Validation Guide: Playlist Entry Controls and Invidious Block Cleanup

**Feature**: `specs/006-playlist-entry-controls`

Run `npm ci`, `npx playwright install chromium`, `npm run build`, `npm run serve`, then
`npm test`. Verify:
- "Current video" panel absent; full-width disclaimer at bottom of "Discover with Invidious";
  Invidious results and embedded player remain.
- Each valid playlist entry shows Remove and Play/Stop buttons; Play shows the YouTube embed
  below the entries input and auto-plays; Stop hides it and stops media.
- Remove deletes the entry line and updates live link/message; no horizontal scroll at
  360–1920 px in en/pt/es.
