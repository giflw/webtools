# Research: Internationalization (en, pt, es)

## Decision 1: Client-side static JSON resources with `data-i18n` markup

- **Decision**: Store shared strings in `src/assets/i18n/site.<lang>.json` and per-tool strings
  in `src/assets/i18n/<tool>.<lang>.json` (`en`, `pt`, `es`). Mark translatable text in Nunjucks
  templates with `data-i18n="<key>"` (and `data-i18n-placeholder` where needed); load the
  global resource plus the page's tool resource with `fetch` using the Eleventy `url` filter
  base path, and apply translations via `textContent`/attribute APIs.
- **Rationale**: Keeps the site static and centralizes each tool's strings in its own JSON files
  while letting the browser auto-select the locale; `textContent` satisfies constitution V.
- **Alternatives considered**:
  - Build-time localized HTML copies for each language: rejected because it triples generated
    pages, complicates the catalog/base path, and does not use per-tool JSON at runtime.
  - Hardcoded JS string maps: rejected because the requirement asks for JSON resources.

## Decision 2: Locale detection and in-visit persistence via URL language parameter

- **Decision**: Resolve the active locale from `?lang=<code>` first, then `navigator.languages`
  / `navigator.language` mapped to base language (`pt-BR` → `pt`, `es-MX` → `es`), falling back
  to `en`. When an explicit language is chosen, append `?lang=<code>` to internal links on the
  page and on navigation so the choice persists across pages during the visit without cookies
  or localStorage. Set `document.documentElement.lang` to the active locale early.
- **Rationale**: Satisfies FR-003 and FR-006 while respecting the no-storage constraint and
  GitHub Pages static hosting (including `BASE_PATH=/webtools/`).
- **Alternatives considered**:
  - localStorage/cookie persistence: rejected because the spec assumes session-only state and
    constitution I forbids stored user data.
  - History-state-only persistence: rejected because full page navigations would lose the
    choice on static sites.

## Decision 3: English key fallback and E2E compatibility

- **Decision**: Look up keys in the active tool/global resource first, then in the English
  resource for the same scope, then leave the original English template text in place; never
  show raw keys. English JSON values MUST match current English UI text exactly so existing
  Playwright assertions remain valid.
- **Rationale**: Guarantees FR-007 and prevents regressions in the existing test suite under
  the default `en-US` browser locale.
- **Alternatives considered**: Rendering missing keys literally: rejected by FR-007.

## Decision 4: Language selector in shared header with native labels

- **Decision**: Render a labelled control in `src/_includes/layouts/base.njk` with buttons or
  options `English`, `Português`, `Español`, marking the active language with `aria-current` or
  `aria-pressed`; switching reloads/navigates with `?lang=<code>` or re-applies translations
  immediately and rewrites internal links.
- **Rationale**: Implements the clarified FR-005 placement and native spelling labels.
- **Alternatives considered**: Dedicated catalog tool page: rejected by clarification Q3 = B.

## Dependencies and integration

- Uses standard browser APIs (`fetch`, `navigator.languages`, `URL`) and existing Eleventy
  passthrough for `/assets`. No new runtime dependencies.
- Dynamic messages built in JS (playlist errors, status, notifications) should read strings
  from the active resource where practical, with English fallback for untranslated dynamic
  strings in v1 (key coverage tracked in data-model.md).
