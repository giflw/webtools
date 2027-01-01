# Quickstart & Validation Guide: Inline Invidious Result Player

**Feature**: `specs/008-inline-result-player`

Run `npm ci`, `npx playwright install chromium`, `npm run build`, `npm run serve`, `npm test`.
Verify: selecting a search result shows an auto-playing embedded Invidious player inside that
result below its icon/description; selecting another result moves the player; no separate
player area remains; blocked/timeout embedding shows fallback guidance and a YouTube link
inside the selected result; no horizontal scroll at 360–1920 px.
