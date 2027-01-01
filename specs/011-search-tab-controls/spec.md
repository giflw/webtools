# Feature Specification: Search Tab Controls and Per-Entry Re-Search

**Feature Branch**: `011-search-tab-controls`

**Created**: 2027-01-01

**Status**: Draft

**Input**: User description: "add a close button to remove tabs from search results. add a toggle to auto close a tab when an entry from that result list is added to playlist entry. keep it enabled by default, use chip style in this toggle

after adding a link to playlist, add a search button (side by side entry remove button) that redo that search on invidious pane as new tab. if that tab already exists just select it again"

## Clarifications

### Session 2027-01-01

- Q: What should happen to a closed tab's cached results? → A: Option A - Discard the tab and its
  cached results; reopening the same term triggers a fresh search.
- Q: What text should an entry's search button search in Invidious? → A: Option B - The raw
  entry text or video ID, not the video title.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Manage Invidious result tabs (Priority: P1)

Each Invidious search result tab has a close button, and a chip-style toggle controls whether a
tab closes automatically when a video from its result list is added to the playlist. The toggle
is enabled by default.

**Why this priority**: Keeps the results area tidy as visitors work through multiple search
terms while letting them opt out of automatic closing.

**Independent Test**: Trigger two unrecognized search terms so two tabs appear; close one with
its close button; add a result from the other tab with the chip toggle enabled and verify that
tab closes automatically; disable the chip toggle, add another result, and verify the tab stays.

**Acceptance Scenarios**:

1. **Given** search result tabs are displayed, **When** they render, **Then** each tab has a
   labelled close button and a chip-style auto-close toggle is visible and enabled by default.
2. **Given** a visitor activates a tab's close button, **When** the tab is removed, **Then** the
   active tab switches to a remaining tab or the default view and no broken frame or results
   remain.
3. **Given** the auto-close chip toggle is enabled, **When** a visitor adds an entry from that
   tab's result list to the playlist, **Then** that tab closes automatically while the playlist
   entry and live playlist link remain intact.
4. **Given** the auto-close chip toggle is disabled, **When** a visitor adds an entry from a tab,
   **Then** that tab remains open with its results.

---

### User Story 2 - Re-search from a playlist entry (Priority: P1)

Each playlist entry row has a search button beside its Remove button. Activating it runs that
entry's search in the Invidious pane as a new result tab, or selects the existing tab if one
already exists for the same term.

**Why this priority**: Lets visitors jump back to the discovery results for any entry without
retyping the term or duplicating result tabs.

**Independent Test**: Add a playlist entry, activate its search button, and verify a result tab
for the corresponding term is created and selected; activate it again and verify the same tab is
selected with no duplicate tab created.

**Acceptance Scenarios**:

1. **Given** playlist entries are displayed with Remove buttons, **When** they render, **Then**
   each entry also has a search button side by side with its Remove button.
2. **Given** no result tab exists for an entry's raw text or video ID, **When** the visitor
   activates that entry's search button, **Then** the Invidious pane creates and selects a new
   result tab searching that raw entry text or video ID.
3. **Given** a result tab for the term already exists, **When** the visitor activates that
   entry's search button, **Then** the existing tab is simply selected again and no duplicate
   tab is created.
4. **Given** no Invidious host is available yet, **When** the entry's search button is
   activated, **Then** a clear error or retry state is shown without breaking the playlist form.

---

### Edge Cases

- Closing the last remaining tab returns the results pane to the default idle/trending view.
- Closing a tab whose in-flight search is still running aborts that request and ignores its
  late response.
- Tabs whose normalized term differs only by surrounding whitespace or case are treated as the
  same tab for selection.
- Auto-close applies only to the tab that owns the added result, not to other open tabs.
- Reopening a term whose tab was previously closed starts a fresh search with no cached results.
- Adding a video to the playlist via the "Add current video" control or another tab's results
  closes only the originating tab when auto-close is enabled.
- Keyboard and assistive technology: tab close buttons, the chip toggle, and entry search
  buttons are reachable, labelled, and announce state changes.
- All new labels and status messages are translated in `en`, `pt`, and `es`.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Every search result tab MUST include a close control that removes that tab.
- **FR-002**: A chip-style toggle MUST control automatic closing of a tab when a result from
  that tab is added to the playlist, MUST be enabled by default on each visit, and MUST expose
  its on/off state to assistive technology.
- **FR-003**: When the auto-close toggle is enabled, adding a result from a tab MUST remove that
  tab while preserving the playlist entry, live link, and message; when disabled, the tab MUST
  remain open.
- **FR-004**: Each playlist entry row MUST provide a search button side by side with its Remove
  button.
- **FR-005**: Activating an entry's search button MUST open a new Invidious result tab for that
  entry's term and select it; if a matching tab already exists, it MUST select that tab again
  without creating a duplicate.
- **FR-006**: Closed tabs MUST be discarded together with their cached results; reopening the
  same term MUST trigger a fresh search.
- **FR-007**: The search term used by an entry's search button MUST be the entry's raw text or
  video ID, not its video title.
- **FR-008**: All new controls MUST be keyboard operable, labelled, localized in `en`, `pt`, and
  `es`, responsive from 360 px through 1920 px, and MUST NOT regress live playlist generation,
  message/sharing, or Invidious fallbacks.

### Key Entities

- **Search result tab**: A named term tab with its results, loading/error status, and a close
  control; identified by normalized term.
- **Auto-close chip toggle**: A session-only boolean control (default `true`) that determines
  whether a tab closes after one of its results is added to the playlist.
- **Entry search action**: The per-entry button that selects or creates the matching Invidious
  result tab.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of search result tabs expose a working close control, and the auto-close chip
  toggle is enabled by default and visibly reflects its state.
- **SC-002**: With auto-close enabled, adding a result from a tab removes only that tab within
  1 second while preserving the playlist entry and live link; with auto-close disabled, the tab
  stays open.
- **SC-003**: Activating a playlist entry's search button creates and selects a result tab when
  absent, and selects the existing tab without duplication when present.
- **SC-004**: All existing and updated verification passes with no regressions, full keyboard
  accessibility, localized labels in `en`, `pt`, and `es`, and no horizontal scrolling at
  360–1920 px.

## Assumptions

- This feature builds on the per-entry playlist list with Remove buttons specified in
  `specs/006-playlist-entry-controls/`; that control set is a prerequisite for the per-entry
  search button.
- The auto-close chip toggle is session-only (in memory, enabled by default on every load); no
  cookies, localStorage, backend, analytics, or secrets are introduced.
- Tab identity is determined by a normalized term (trimmed and case-insensitive).
- All new labels are added to `playlist-builder.{en,pt,es}.json` and applied via safe DOM APIs.
