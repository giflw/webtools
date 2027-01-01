# Feature Specification: Internationalization (en, pt, es)

**Feature Branch**: `007-internationalization`

**Created**: 2027-01-01

**Status**: Draft

**Input**: User description: "add support for internationalization using a json per tool

add en, pt and es by now

auto select language by user locale

add language selection tool with language name in its native spelling as label"

## Clarifications

### Session 2027-01-01

- Q: How should the translation JSON files be organized per tool? → A: Option A - One JSON
  file per tool per language; shared translations are kept in a global file per language.
- Q: Which parts of the site should be translated? → A: Option A - Shared shell, home page,
  and all tool pages.
- Q: Where should the language selection control appear? → A: Option B - Control in the shared
  header on every page.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Automatically select the visitor's language (Priority: P1)

A visitor opens any page on the site and sees the interface in their browser's preferred
language among English, Portuguese, and Spanish, falling back to English when their locale is
not supported. Translations are organized as JSON resources per tool.

**Why this priority**: Makes the site accessible to Portuguese and Spanish visitors without
requiring any manual setup, while keeping content maintainable per tool.

**Independent Test**: Emulate browser locales `en`, `pt`, `pt-BR`, `es`, `es-MX`, and an
unsupported locale; verify the declared translated content switches accordingly and that
unsupported locales show English with no missing-key placeholders.

**Acceptance Scenarios**:

1. **Given** the visitor's browser locale is Portuguese (`pt` or `pt-BR`), **When** a page
   loads, **Then** visible text within the declared translation scope appears in Portuguese.
2. **Given** the visitor's browser locale is Spanish (`es` or a regional variant), **When** a
   page loads, **Then** visible text within the declared translation scope appears in Spanish.
3. **Given** the visitor's browser locale is English or unsupported, **When** a page loads,
   **Then** visible text appears in English with no missing translations.

---

### User Story 2 - Change language with a native-spelling header selector (Priority: P1)

A visitor can choose a language explicitly from a control in the shared site header, using
controls labelled with each language's native name: **English**, **Português**, and
**Español**. The selected language takes effect immediately.

**Why this priority**: Lets visitors override the automatic locale choice when their browser
locale and preferred reading language differ.

**Independent Test**: Open the site with an English locale, choose **Español** using the
selector labelled in native spelling, and verify the declared content switches immediately to
Spanish; repeat for **Português** and **English**.

**Acceptance Scenarios**:

1. **Given** any page is open, **When** the shared header renders, **Then** its language
   selection control is visible with options/buttons labelled exactly **English**,
   **Português**, and **Español** and the current language is indicated.
2. **Given** the visitor selects another language, **When** the selection is made, **Then**
   visible text within the declared translation scope switches immediately to that language.
3. **Given** the selected language differs from the browser locale, **When** the visitor
   navigates to another tool page, **Then** the chosen language remains active for that visit.

---

### Edge Cases

- Regional locale variants (for example `pt-BR`, `es-419`, `en-GB`): map to the base language.
- Unknown or empty browser locale: fall back to English.
- Missing translation key in a non-English resource: fall back to the English value and never
  display raw key placeholders.
- Dynamic content built from translated pieces (errors, status messages, message builder):
  stays consistent in the active language.
- Keyboard and assistive technology: language controls are reachable, labelled in native
  spelling, and announce the active language.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The site MUST support English (`en`), Portuguese (`pt`), and Spanish (`es`).
- **FR-002**: Translation strings for each tool MUST be stored in one JSON file per tool per
  language (`<tool>.<lang>.json`); shared strings (site shell, home page, and language
  selector) MUST be stored in one global JSON file per language (`site.<lang>.json`).
- **FR-003**: The active language MUST be auto-selected from the visitor's browser locale, with
  base-language matching for regional variants and English fallback for unsupported locales.
- **FR-004**: Translated content MUST cover the shared site shell, home page, and all tool
  pages.
- **FR-005**: A language selection control MUST be provided in the shared header on every
  page, with labels exactly **English**, **Português**, and **Español** and an indication of
  the active language.
- **FR-006**: Selecting a language MUST immediately update visible text within the translated
  scope and keep that choice across navigation during the same visit.
- **FR-007**: Missing keys in a non-English resource MUST fall back to English, and no raw
  translation keys or placeholder tokens MAY be shown to visitors.
- **FR-008**: Text expansion in Portuguese and Spanish MUST NOT cause horizontal scrolling
  from 360 px through 1920 px, and WCAG 2.1 AA contrast MUST be preserved.

### Key Entities

- **Locale**: A supported language code (`en`, `pt`, `es`) derived from the browser locale or
  explicit selection.
- **Translation resource**: JSON content mapping keys to localized strings for a tool (and
  any shared strings within the declared scope).
- **Language selector**: A control in the shared header offering `English`, `Português`, and
  `Español` as native-spelling labels and exposing the active locale.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: With browser locales `en`, `pt`, `pt-BR`, `es`, and `es-MX`, 100% of visible
  strings within the declared translation scope render in the expected language within 1
  second of page load.
- **SC-002**: Unsupported locales fall back to English with zero missing-key placeholders or
  raw translation keys.
- **SC-003**: The language selector displays exactly **English**, **Português**, and
  **Español**, and switching languages updates the declared content immediately.
- **SC-004**: All existing and updated verification passes with no regressions, no broken
  internal links/assets, no horizontal scrolling at 360–1920 px in any supported language, and
  preserved keyboard accessibility.

## Assumptions

- Language selection is session-only (in memory and navigation state); no cookies,
  localStorage, accounts, backend, analytics, or stored user data are introduced.
- Native-spelling labels are fixed: `English`, `Português`, `Español`.
- Region variants map to their base language (for example `pt-BR` → `pt`, `es-MX` → `es`).
- Shared translations live in global per-language files; each tool has its own per-language
  JSON file, and no new catalog tool page is added for language selection.
- The site remains static and browser-only; translations are loaded as static JSON assets.
