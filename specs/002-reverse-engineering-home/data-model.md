# Data Model: Reverse Engineering and Home with Black-and-White Palette

**Feature**: `specs/002-reverse-engineering-home`
**Date**: 2026-12-31

## 1. SourceViewTarget

A user-entered target URL for the source view.

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `url` | string | yes | Non-empty target URL; used to fetch the response HTML |

**Validation rules**:
- The URL must be non-empty after trimming.
- URLs with unsupported schemes (for example `data:` or `about:`) are rejected as invalid target URLs.
- Fetching uses the standard browser `fetch`; no execution of scripts.

## 2. PageSource

The source view result for a target URL.

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `html` | string | yes | Raw HTML of the target response (stringified document) |
| `cssResources` | `string[]` | no | URLs of extracted external `<link rel="stylesheet">` elements |
| `jsResources` | `string[]` | no | URLs of extracted `<script src="...">` elements |

**Derivation rules**:
- Extract CSS resources from `<link rel="stylesheet">` elements and JS resources from `<script src="...">` elements in the HTML; inline style/script blocks are not extracted as resources.
- Do not execute, load, or fetch the listed resources; they are only reported.
- If the target URL is unreachable or returns a non-HTML response, the source view shows an error and produces no `PageSource`.
- Inline style/script blocks in the HTML are not listed in `cssResources` or `jsResources`; they are part of the raw `html` only.

## 3. HomePalette

The black-and-white inspired palette applied to the home page.

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `background` | CSS color | yes | Home page background (black or white) |
| `surface` | CSS color | yes | Home page card/panel background (black or white, or a gray shade) |
| `text` | CSS color | yes | Primary text color (black on white) |
| `muted` | CSS color | yes | Secondary text color (a gray shade) |
| `border` | CSS color | yes | Border/divider color (a gray shade) |
| `accent` | CSS color | yes | Home page link/focus accent (black in light mode, white in dark mode) |
| `accentText` | CSS color | yes | Text color on home page accent backgrounds (white in light mode, black in dark mode) |

**Derivation rules**:
- The palette must use only black, white, and gray tones in both light and dark modes.
- Other pages do not use this palette (they keep the standard light theme).

## State Transitions

(initial) → user enters a target URL → source view request → success (PageSource) or error.
(invalid target URL, i.e. empty/whitespace-only or unsupported scheme) → the source view shows a validation error and produces no `PageSource`.

(home) → home page renders with HomePalette → other pages render with the standard light theme.
