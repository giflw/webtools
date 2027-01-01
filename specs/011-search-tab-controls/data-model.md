# Data Model: Search Tab Controls and Per-Entry Re-Search

**Feature**: `specs/011-search-tab-controls`

## 1. Search result tab (extended)

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `query` | string | yes | Displayed search term |
| `key` | string | yes | Normalized `query.trim().toLowerCase()` |
| `results` | object[] | yes | Cached normalized results; discarded on close |
| `resultsStatus` | string | yes | `"idle"` \| `"loading"` \| `"ready"` \| `"empty"` \| `"error"` |
| `resultsError` | string | no | Error message on failure |
| `closeLabelKey` | string | yes | Accessible close-control label |

## 2. Auto-close chip toggle

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `enabled` | boolean | yes | Default `true` on every load; session-only |
| `style` | `"chip"` | yes | Chip button with `aria-pressed` |

## 3. Entry search action

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `term` | string | yes | Raw entry text or video ID |
| `key` | string | yes | Normalized `term` |
| `action` | `"select"` \| `"create-and-search"` | yes | Select matching tab or create and search |
