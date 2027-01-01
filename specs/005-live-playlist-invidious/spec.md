# Feature Specification: Live Playlist Generation and Automatic Invidious Discovery

**Feature Branch**: `005-live-playlist-invidious`

**Created**: 2027-01-01

**Status**: Draft

**Input**: User description: "all these requirements are for youtube playlist generator tool: - generate playlist link live (no button click) - move generated link to build your playlist block (remote generated playlist) - move discover with invidious block to generated playlist block place - automatic load invidious (move browse youtube button) - if entry in playlist generator is not an youtube link automatic enable invidious and search it. do it for each unrecognized entry (one entry per line in playlist generator is one search term in invidious)."

## Clarifications

### Session 2027-01-01

- Q: When should Invidious load automatically, and what should happen to the "Browse YouTube" button? → A: Option B - Load on page open; remove the "Browse YouTube" button entirely.
- Q: Should the message-builder and iframe playlist preview controls be kept, and if so, where? → A: Option B - Move the message into "Build your playlist"; drop the iframe playlist preview.
- Q: After Invidious searches an unrecognized line, what should happen with its results? → A: Option A - Show results per term for the visitor to choose and add manually.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Live playlist link inside the build block (Priority: P1)

A visitor opens the YouTube Playlist Builder and enters a title and a list of YouTube links or
video IDs. The playlist link appears and updates immediately inside the "Build your playlist"
block as they type, with no generate button to click. The former separate "Generated playlist"
block is gone, and "Discover with Invidious" now occupies that block's former position.

**Why this priority**: Removing the extra click and consolidating the link with the inputs makes
the primary workflow faster and keeps the page compact.

**Independent Test**: Open the tool page, enter a title and two valid YouTube entries, and
verify the playlist link updates live without clicking any button; confirm the link and its
controls are inside the "Build your playlist" block and "Discover with Invidious" is in the
second block position.

**Acceptance Scenarios**:

1. **Given** the tool page is open, **When** the visitor enters a non-empty title and valid
   YouTube entries, **Then** the generated playlist link is displayed immediately inside the
   "Build your playlist" block without any button click.
2. **Given** a playlist link has been generated, **When** the visitor edits the title or
   entries, **Then** the link updates immediately to reflect the current valid entries and
   title.
3. **Given** the tool page is viewed, **When** it renders, **Then** there is no separate
   "Generated playlist" block or iframe playlist preview, the generated link, its controls,
   and the message with its copy control are in the "Build your playlist" block, and
   "Discover with Invidious" is in the position formerly occupied by "Generated playlist".

---

### User Story 2 - Automatic Invidious loading and searching unrecognized entries (Priority: P1)

The Invidious discovery capability loads automatically without requiring the visitor to click
a "Browse YouTube" button. When the visitor types something into the playlist generator that
is not a recognized YouTube link or video ID, Invidious is enabled automatically and each such
unrecognized line is searched in Invidious, with one line treated as one search term.

**Why this priority**: It removes manual mode switching and turns free-form terms in the
playlist input directly into video discovery.

**Independent Test**: Enter unrecognized text lines into the playlist input and verify that
Invidious is enabled automatically and each line is searched as a separate term; verify that
Invidious loads without clicking "Browse YouTube".

**Acceptance Scenarios**:

1. **Given** the tool page is open, **When** the page loads, **Then** Invidious loads its
   public instances automatically, the discovery panel is visible without a manual toggle,
   and no "Browse YouTube" button is present.
2. **Given** the playlist input contains a line that is not a recognized YouTube link or video
   ID, **When** that line is present, **Then** Invidious is enabled automatically and that line
   is searched as a search term.
3. **Given** several unrecognized lines are entered, one per line, **When** Invidious searches
   them, **Then** each line produces a separate search term and result set without merging
   lines into a single query.
4. **Given** valid YouTube entries are also present alongside unrecognized lines, **When** the
   playlist link is derived, **Then** it still includes the valid videos in order and excludes
   the unrecognized lines until the visitor chooses a result to add manually.

---

### Edge Cases

- Empty or whitespace-only lines in the playlist input: ignored; they are neither playlist
  entries nor Invidious search terms.
- Unrecognized entry with commas on one line: the line is treated as one search term per the
  one-line-per-term rule.
- Very many unrecognized lines: Invidious search does not freeze the page; loading and error
  states are shown clearly and the manual playlist input remains usable.
- Invidious instance list or a search fails: a clear error with retry is shown; the live
  playlist link from valid YouTube entries still works.
- Clearing or editing an unrecognized line: its corresponding search term is updated or
  removed without leaving stale results.
- Existing playlist link length limit: the link is never silently truncated when valid
  entries grow too long.
- Removed controls: no "Browse YouTube" button, "Generated playlist" block, or iframe playlist
  preview remains in the layout or documentation.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The tool MUST derive and display the generated playlist link live as the title or
  entries change, with no button click required.
- **FR-002**: The generated playlist link and its copy/open controls MUST be located inside the
  "Build your playlist" block, and the separate "Generated playlist" block MUST be removed.
- **FR-003**: The "Discover with Invidious" block MUST be placed in the position formerly
  occupied by the "Generated playlist" block.
- **FR-004**: The message built from search terms and the generated playlist link, together
  with its copy control, MUST appear inside the "Build your playlist" block; the iframe
  playlist preview and its "Open playlist in iframe" control MUST be removed.
- **FR-005**: Existing validation, deduplication, title encoding, URL length guard, and
  clipboard/open behavior MUST continue to work with live generation.
- **FR-006**: Invidious MUST load its public instances automatically when the tool page opens,
  the discovery panel MUST be visible without a manual toggle, and the "Browse YouTube
  (Invidious)" button MUST be removed.
- **FR-007**: Any line in the playlist generator that is not a recognized YouTube link or video
  ID MUST automatically enable Invidious and trigger an Invidious search for that line, with
  one line corresponding to one search term.
- **FR-008**: When multiple unrecognized lines exist, each MUST be searched separately and its
  results kept distinguishable by the originating search term; results MUST be shown for the
  visitor to choose and add manually, with no automatic addition of any result.
- **FR-009**: Invidious loading, empty-results, and error states MUST remain visible with retry
  actions, and failures MUST NOT block live playlist generation from recognized YouTube
  entries.

### Key Entities

- **Playlist draft**: The visitor's current title, ordered lines of input, recognized valid
  YouTube video entries, invalid/unrecognized lines, derived playlist link, and validation
  errors.
- **Invidious search term**: An unrecognized line from the playlist draft, paired with its
  current search results and status, used to discover a video to add to the playlist.
- **Invidious discovery view**: The automatically loaded discovery panel, its selected public
  instance, active search terms, result sets, and embedded player state.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: After entering a title and at least two valid YouTube entries, the shareable
  playlist link is visible within 1 second without clicking any generate button.
- **SC-002**: 100% of unrecognized lines in the playlist input are turned into individual
  Invidious search terms, and results for each term are shown within 5 seconds when the
  selected instance responds.
- **SC-003**: The generated link and message appear in "Build your playlist", "Discover with
  Invidious" occupies the former "Generated playlist" position, and there is no "Browse
  YouTube" button, iframe preview, dangling block, or broken internal link/asset.
- **SC-004**: All existing verification for the remaining catalog and tool behaviors continues
  to pass with updates reflecting the new live/layout behavior and no regressions.
- **SC-005**: Control labels, keyboard operation, live status announcements, and WCAG 2.1 AA
  contrast are preserved after the layout change.

## Assumptions

- Recognized YouTube inputs remain the formats already supported (watch, short, Shorts,
  embed, live links with extra query parameters, bare 11-character video IDs), deduplicated by
  first occurrence.
- Search terms are derived line by line from the playlist input (one line = one term); blank
  lines are ignored.
- Invidious continues to use public instances from Invidious's official instances list, with
  the existing fallback behavior for unavailable instances; loading starts on page open and
  failures never block the manual playlist form.
- Search results produced from unrecognized lines are never added automatically; the visitor
  explicitly selects a video to add, preserving the existing add-to-playlist workflow.
- The site remains static with no backend, storage, analytics, or secrets; all state is
  session-only.
