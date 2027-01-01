# Data Model: Internationalization (en, pt, es)

**Feature**: `specs/007-internationalization`
**Date**: 2027-01-01

## 1. Locale

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `code` | `"en"` \| `"pt"` \| `"es"` | yes | Active language code; `en` default |
| `source` | `"query"` \| `"browser"` \| `"fallback"` | yes | How the code was chosen |
| `rawBrowserLocale` | string | no | Original `navigator.language`/`navigator.languages` value |

**Derivation rules**:
- `?lang=<code>` takes precedence when it is one of `en`, `pt`, `es`.
- Otherwise map the first supported browser locale to its base language (`pt-BR` → `pt`,
  `es-419` → `es`, `en-GB` → `en`).
- If none match, use `en` with source `fallback`.

## 2. TranslationResource

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `scope` | `"site"` \| `"playlist-builder"` \| `"base64-tool"` | yes | Global (`site`) or per-tool scope |
| `language` | `"en"` \| `"pt"` \| `"es"` | yes | Language of the JSON file |
| `entries` | object | yes | Flat or nested string map from keys to localized text |
| `path` | string | yes | Static JSON path under `assets/i18n/` |

**Validation rules**:
- One `site.<lang>.json` per language for shared shell, home, catalog labels, and selector.
- One `<tool>.<lang>.json` per tool per language for tool-specific strings.
- Missing keys in a non-English resource fall back to the English resource in the same scope,
  then to the original template text; raw keys MUST NOT be displayed.

## 3. LanguageSelector

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `options` | object[] | yes | Exactly `{code:"en", label:"English"}`, `{code:"pt", label:"Português"}`, `{code:"es", label:"Español"}` |
| `activeCode` | string | yes | Matches active `Locale.code` and is marked for assistive technology |
| `location` | string | yes | Shared site header on every page |

## State Transitions

(page load) → resolve Locale (query → browser → fallback) → load global + tool JSON → apply
translations to `data-i18n` nodes and set `document.documentElement.lang`.
(select language) → update Locale → apply translations immediately and carry `?lang=<code>`
on internal links for the rest of the visit.
