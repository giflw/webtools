# Data Model: Playlist Entry Controls and Invidious Block Cleanup

**Feature**: `specs/006-playlist-entry-controls`
**Date**: 2027-01-01

## 1. Playlist entry item (displayed)

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `videoId` | string | yes | Validated 11-character YouTube ID |
| `label` | string | yes | Video title when known, else `videoId` or raw entry |
| `raw` | string | yes | Original entry line, used when removing |
| `removeControl` | string | yes | Labelled Remove button deleting this entry from input |
| `playControl` | `"Play"` \| `"Stop"` | yes | Play starts inline playback; Stop clears it |

## 2. Inline playback state

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `videoId` | string | no | Currently playing ID; empty when stopped |
| `visible` | boolean | yes | `false` when stopped; player hidden and media stopped |

**Derivation rules**: player uses `https://www.youtube.com/embed/<videoId>?autoplay=1`,
cleared (`src=""`, hidden) on Stop, Remove of the active entry, or Clear playlist.

## 3. Invidious disclaimer

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `text` | string | yes | Full-width notice at bottom of Invidious block about third-party instances |
| `width` | string | yes | Spans full width of the Invidious block |
