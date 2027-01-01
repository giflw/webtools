# Data Model: Remove Source View Tool

**Feature**: `specs/003-remove-source-view`
**Date**: 2027-01-01

This feature introduces no new entities or fields. It constrains the existing catalog and
published-site entity sets by removing the Source View tool.

## 1. Tool catalog (`src/_data/tools.json`)

After removal, the catalog contains only the remaining tools.

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `id` | string | yes | Stable tool identifier; `playlist-builder` remains |
| `name` | string | yes | Tool name shown on the home page |
| `description` | string | yes | Short description shown on the home page |
| `url` | string | yes | Dedicated page path; `/tools/playlist-builder/` remains |
| `status` | string | no | Display status badge when present |

**Validation rules**:
- No catalog entry with id `source-view` or name `Source View` may remain.
- Every catalog entry MUST correspond to a reachable published page.

## 2. Published site

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `pages` | `string[]` | yes | Static pages under `_site/`; excludes `/tools/source-view/` |
| `assets` | `string[]` | yes | Static assets under `_site/assets/`; excludes Source View-only CSS/JS |
| `internalLinks` | `string[]` | yes | Every internal link MUST resolve to a published page or asset |

**Derivation rules**:
- Removing the tool deletes its dedicated page (`src/tools/source-view.njk`) and its dedicated
  assets (`src/assets/css/source-view.css`, `src/assets/js/lib/source-view.js`).
- `src/assets/css/home.css` and `src/index.njk` are unchanged; the home page palette remains.

## State Transitions

(catalog with Source View) → remove catalog entry and dedicated page/assets → (catalog with
remaining tools only; no Source View page published).
