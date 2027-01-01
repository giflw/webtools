# Data Model: Inline Invidious Result Player

**Feature**: `specs/008-inline-result-player`

## 1. Inline result player

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `videoId` | string | yes | Validated 11-character YouTube ID from the selected result |
| `src` | string | yes | `buildEmbedUrl(selectedHost, videoId)` with `?autoplay=1` |
| `status` | `"loading"` \| `"ready"` \| `"warning"` | yes | Drives inline fallback guidance |
| `fallbackLink` | string | no | `https://www.youtube.com/watch?v=<videoId>` when warning |

**Derivation rules**: only the selected result has a player; host switch, clear, or another
selection removes the previous iframe and stops its media.
