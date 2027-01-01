# Data Model: Language Selector Combo Box

**Feature**: `specs/009-language-selector-combobox`

## 1. Language combo box

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `value` | `"en"` \| `"pt"` \| `"es"` | yes | Matches active `Locale.code` on every load and after selection |
| `options` | object[] | yes | `English`, `Português`, `Español` (native spelling) |
| `style` | `"theme-matched"` | yes | Colors bound to effective CSS custom properties in light/dark modes |

**State transitions**: auto-detected locale → select value set; `change` event → active locale
updated, `?lang=` carried on internal links, translations applied immediately.
