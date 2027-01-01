# Quickstart & Validation Guide: Share Button and Video-Title Message

**Feature**: `specs/010-share-button`  
**Date**: 2027-01-01

This guide defines how to run, build, and prove the feature end-to-end. Data shapes and rules
live in [data-model.md](./data-model.md).

## Prerequisites

- Node.js 22 or newer and npm.
- Playwright Chromium installed with `npx playwright install chromium`.

## Setup

```bash
npm ci
npx playwright install chromium
```

## Run Locally

```bash
npm run build   # Eleventy builds src/ into _site/
npm run serve   # Eleventy dev server, default http://localhost:9000/
```

- Open `http://localhost:9000/tools/playlist-builder/`.

## Automated Verification

```bash
npm run test:unit   # Node built-in test runner: video-title message and share URL encoding
npm run test:e2e    # Playwright Chromium: share options, message, Invidious search removal
npm test            # unit + E2E + build verification
```

Expected:
- Unit tests pass for message derivation (known titles, ID/text fallback, blank line + link)
  and encoded WhatsApp/Telegram/email URLs.
- Playwright tests pass for Share menu options, Copy, external share targets, Escape/keyboard,
  localized labels, video-title message, and removal of the Invidious search input.
- All existing catalog, Base64, and i18n tests remain green.

## Manual Validation Scenarios

### 1. Video-title message and Share options (US1 / FR-001–FR-007 / SC-001–SC-003)

1. Open `/tools/playlist-builder/`, enter a title, and add two valid YouTube entries (at least one
   selected from Invidious results): the message shows each entry's video title on its own line,
   then a blank line and the generated playlist link; unrecognized search terms do not appear.
2. Activate **Share**: verify the four options **Copy**, **WhatsApp**, **Telegram**, and **Email**.
3. Choose **Copy**: the exact message is copied and success is announced; test keyboard opening,
   Escape, and focus return.
4. Choose **WhatsApp**, **Telegram**, or **Email**: the corresponding prefilled share target
   opens in a new tab or mail client without losing the current tool state.
5. Clear all entries: **Share** is hidden/disabled and no empty share target is offered.

### 2. Invidious search input removed (US1 / FR-008 / SC-004)

1. In "Discover with Invidious", confirm no standalone search textarea or **Search** button.
2. Enter an unrecognized line in the playlist input: Invidious searches it automatically with a
   per-term result tab; select a result and add it manually with **+**.
3. Use **Browse trending** and confirm results still work.
4. Switch between `en`, `pt`, and `es` and verify share labels and status messages are localized;
   check no horizontal scrolling at 360 px and 1920 px.

## Expected Traceability

| Scenario | Spec coverage |
|----------|---------------|
| Share placement and four options | US1, FR-001, FR-003, SC-001 |
| Copy and external share targets | US1, FR-004, FR-005, SC-001, SC-002 |
| Video-title message and empty state | US1, FR-002, FR-006, SC-003 |
| Accessibility, localization, responsive | US1, FR-007, SC-005 |
| Invidious search input removal | US1, FR-008, SC-004 |
