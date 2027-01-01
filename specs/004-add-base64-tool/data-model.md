# Data Model: Base64 Encoder/Decoder Tool with Matrix Green Accent

**Feature**: `specs/004-add-base64-tool`
**Date**: 2027-01-01

## 1. Base64Conversion

The visitor's current conversion state on the Base64 tool page.

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `inputText` | string | yes | User-entered text or Base64 string; session-only, in memory |
| `direction` | `"encode"` \| `"decode"` | yes | Conversion direction; exactly one of the two |
| `outputText` | string | no | Derived result; empty when input is empty or validation fails |
| `error` | string | no | Validation message when decoding invalid Base64 |

**Derivation rules**:
- Encode: UTF-8 bytes of `inputText` converted to standard Base64 (RFC 4648).
- Decode: surrounding whitespace trimmed; non-Base64 characters or malformed padding produce
  an `error` and no `outputText`; decoded bytes must be valid UTF-8 and canonical Base64.
- Empty `inputText` yields empty `outputText` and no `error`.
- Any change to `inputText` or `direction` recomputes the state immediately.

## 2. AccentColor

The matrix green accent used by the Base64 tool page only.

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `accent` | CSS color | yes | Matrix green; `#008000` in light mode, `#3fb950` in dark mode |
| `accentText` | CSS color | yes | Text on accent backgrounds; `#ffffff` in light mode, `#0d1117` in dark mode |

**Derivation rules**:
- Applied only via `src/assets/css/base64-tool.css` on `/tools/base64-tool/`.
- Both light and dark pairs MUST meet WCAG 2.1 AA contrast for normal text.
- Other pages keep their existing accents (home monochrome, other tools YouTube red).

## State Transitions

(empty input) → user types text → (encoded or decoded `outputText`) or (`error` on invalid
Base64).
Switching `direction` recomputes from the current `inputText`; clearing input returns to the
empty state.
