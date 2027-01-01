# Data Model: Share Button with Copy, WhatsApp, Telegram, and Email

**Feature**: `specs/010-share-button`
**Date**: 2027-01-01

## 1. Video title map (in memory)

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `videoId` | string | yes | Valid 11-character YouTube identifier |
| `title` | string | yes | Video title from an Invidious result or manual selection |

**Derivation rules**:
- Populated when the visitor selects or adds a video from Invidious results.
- Never persisted or transmitted; resets on reload.
- If a draft's `videoId` has no entry in the map, the message line falls back to the video ID
  or the original entry text.

## 2. Share content (video-title message)

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `lines` | `string[]` | yes | One line per valid playlist entry in order: known video title, else video ID/original text |
| `playlistUrl` | string | no | Current generated playlist link |
| `text` | string | yes | `lines` joined with `\n`, then `\n\n` and `playlistUrl` when present |

**Validation rules**:
- Unrecognized search terms MUST NOT appear as message lines.
- When no valid entries and no playlist URL exist, `text` is empty and Share is hidden/disabled.

## 3. Share option

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `id` | `"copy"` \| `"whatsapp"` \| `"telegram"` \| `"email"` | yes | Exactly four options |
| `labelKey` | string | yes | Translation key in `playlist-builder.<lang>.json` |
| `target` | string | no | Encoded `wa.me`, `t.me/share/url`, or `mailto:` URL for external options |

**State transitions**:
(closed) → activate Share → (open, four options) → choose option → perform copy/open → (closed,
ARIA status announced); Escape closes and returns focus to Share.
