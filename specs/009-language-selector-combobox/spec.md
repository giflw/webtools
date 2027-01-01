# Feature Specification: Language Selector Combo Box Matching Theme Colors

**Feature Branch**: `009-language-selector-combobox`

**Created**: 2027-01-01

**Status**: Draft

**Input**: User description: "how language selector as a combo box matching theme colors"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Choose a language from a theme-matched combo box (Priority: P1)

The shared header's language selector becomes a single combo box (dropdown) styled with the
site's theme colors instead of a row of buttons. Its options are labelled with each language's
native name—**English**, **Português**, **Español**—and the active language is always selected.

**Why this priority**: A compact combo box reduces header clutter and keeps language switching
visually consistent with the rest of the site in both light and dark themes.

**Independent Test**: Open any page in `en`, `pt`, or `es` locale, verify the header shows one
combo box whose selected option matches the active language, choose **Español**, and verify the
page switches to Spanish with matching theme colors and no regressions.

**Acceptance Scenarios**:

1. **Given** any page is open, **When** the shared header renders, **Then** a single labelled
   combo box is shown with options **English**, **Português**, and **Español**.
2. **Given** the visitor's locale is `pt`, `es`, or `en` (or a regional variant), **When** the
   page loads, **Then** the combo box's selected option matches the auto-detected language.
3. **Given** the visitor chooses another option in the combo box, **When** the selection
   changes, **Then** visible text switches immediately to that language and the choice is
   carried across navigation for the visit.
4. **Given** light or dark theme is active, **When** the combo box (closed, focused, or open)
   renders, **Then** its background, text, border, focus indicator, and selected option match
   the shared theme tokens and meet WCAG 2.1 AA contrast.
5. **Given** the visitor uses a keyboard, **When** they operate the combo box on mobile or
   desktop widths (360 px through 1920 px), **Then** it is reachable, operable, and does not
   cause horizontal scrolling.

---

### Edge Cases

- Browser autofill or restored form state does not override the active locale; the combo box
  reflects the resolved language on every page load.
- Unsupported browser locale: combo box selects **English**.
- Non-English page-specific palette (for example, the monochrome home palette or matrix green
  Base64 tool accent): combo box colors follow the effective theme tokens of that page in both
  light and dark modes.
- Menus opened in dark mode remain legible for both selected and unselected options.
- Existing translated labels for the combo box (`shell.language`) are present in `en`, `pt`,
  and `es`.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The shared header MUST present the language selector as a single combo box with
  a visible or accessible label instead of a group of buttons.
- **FR-002**: The combo box MUST offer exactly three options labelled **English**,
  **Português**, and **Español** in native spelling.
- **FR-003**: The combo box's selected value MUST match the active language on every page load
  (query parameter, browser locale, or English fallback) and after an explicit selection.
- **FR-004**: Changing the combo box value MUST immediately switch the page's language and
  carry `?lang=<code>` on internal links and navigation for the rest of the visit.
- **FR-005**: The combo box MUST be styled with the effective theme colors (background, text,
  border, focus, and option colors) in both light and dark modes, meeting WCAG 2.1 AA contrast.
- **FR-006**: The combo box MUST be keyboard operable with visible focus and MUST NOT cause
  horizontal scrolling from 360 px through 1920 px on any page.

### Key Entities

- **Language combo box**: The single header control exposing `en`, `pt`, and `es` with native-
  spelling labels, reflecting and changing the active locale.
- **Theme-matched select styling**: CSS rules binding the combo box's colors to the effective
  CSS custom properties of the page (including dark mode and page-scoped palettes).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: On every page in `en`, `pt`, or `es`, the header shows exactly one combo box
  whose selected option matches `document.documentElement.lang` within 1 second of load.
- **SC-002**: Selecting a different option switches visible text immediately and preserves the
  chosen language across navigation in the same visit.
- **SC-003**: Combo box colors match the effective theme tokens in light and dark modes with
  WCAG 2.1 AA contrast for text and focus indicators.
- **SC-004**: All existing and updated verification passes with no regressions, keyboard
  operability preserved, and no horizontal scrolling at 360–1920 px in any language.

## Assumptions

- The combo box is a native dropdown control (`<select>`) with values `en`, `pt`, `es` and
  native-spelling option labels; no custom dropdown widget or new dependency is introduced.
- Existing locale auto-detection, English fallback, `?lang=` in-visit persistence, and per-tool
  JSON translation behavior remain unchanged.
- No cookies, localStorage, backend, analytics, or stored user data are introduced.
