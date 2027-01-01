# Feature Specification: Webtools Catalog and YouTube Playlist Builder

**Feature Branch**: `001-webtools-youtube-playlist`

**Created**: 2026-12-31

**Status**: Draft

**Input**: User description: "create a project for static pages published using github pages; this site will have a catalog of webtools; each tool will be a separated static page in this project; you can choose between jekyl and any other static site generator since it can have a central theme configuration, a home page to index all tools and a proper theme for web tools portfolio with name and description of each tool; the first tool will be a form that receives a title and an arbitrary list of youtube links or video ids and generates a single playlist link containing all videos listed and a entitle with the given title; this tool will gava a button that opens youtube in an iframe allowing navigate in the youtube. In this mode there will be a button to add the current iframe youtube link directly to the playlist"

## Clarifications

### Session 2026-12-31

- Q: Since YouTube blocks its full website from loading inside an iframe, what should the embedded mode do instead? → A: Use Invidious for embedded YouTube browsing, and add an option to change the Invidious host using the list of public Invidious instances provided by Invidious itself.
- Q: Since a website cannot read the current page address inside an iframe loaded from another domain, how should the "add current video" button know which video is open in the Invidious frame? → A: Use a tool-managed video browser: list videos from the selected Invidious instance's API in the page, play the selected video in an embedded Invidious player, and have the add button add the currently selected/playing video tracked by the tool.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Browse the webtools catalog (Priority: P1)

A visitor opens the published static site and lands on a home page that presents the webtools portfolio. Every tool is shown with its name and a short description, and selecting a tool opens that tool's own static page. All pages share one consistent site identity and visual theme.

**Why this priority**: The catalog and shared theme are the foundation of the site. Without them, the first tool has no discoverable home and future tools have no reusable presentation structure.

**Independent Test**: Open the site home page, verify every registered tool appears with its name, description, and link, then select one tool and confirm its dedicated page opens with the same shared theme and navigation.

**Acceptance Scenarios**:

1. **Given** the site contains one or more registered tools, **When** a visitor opens the home page, **Then** every tool is listed with its name, description, and a link to its dedicated page.
2. **Given** a visitor is on the home page, **When** they select a tool, **Then** that tool's dedicated static page opens and uses the same shared theme, site identity, and navigation as the rest of the site.
3. **Given** a maintainer adds a new tool page and registers its name, description, and page location, **When** the site is rebuilt, **Then** the new tool appears on the home page and its page is reachable without modifying the shared theme or layout.
4. **Given** the site is published to GitHub Pages, **When** a visitor opens any published page, **Then** the page and its assets load correctly without any server-side runtime.

---

### User Story 2 - Generate a YouTube playlist link from a form (Priority: P1)

A visitor opens the YouTube playlist builder tool page, enters a playlist title and an arbitrary list of YouTube links or video IDs, and obtains one YouTube playlist link that contains all valid listed videos in order and carries the entered title.

**Why this priority**: This is the core purpose of the first tool. It must work independently of the embedded Invidious browsing mode.

**Independent Test**: Open the playlist builder page, enter a non-empty title and at least two entries (for example, a full YouTube link and a bare video ID), and verify a single playlist link is produced that includes those videos in order and preserves the title.

**Acceptance Scenarios**:

1. **Given** a non-empty title and two or more valid entries, **When** the visitor generates the playlist, **Then** one playlist link is shown that includes every valid video in the listed order and carries the given title.
2. **Given** entries in supported forms—full YouTube watch links, short links, Shorts, embed, live, links with extra query parameters or timestamps, and bare video IDs—**When** the visitor generates the playlist, **Then** each entry is recognized as the correct video and included in the playlist.
3. **Given** a title and a list mixing valid and invalid entries, **When** the visitor generates the playlist, **Then** each invalid entry is clearly identified and excluded, and the playlist includes all valid entries in order.
4. **Given** an empty or whitespace-only title, **When** the visitor attempts to generate a playlist, **Then** a clear validation message is shown and no playlist link is produced.
5. **Given** no valid video entries, **When** the visitor attempts to generate a playlist, **Then** a clear validation message is shown and no playlist link is produced.
6. **Given** the same video appears more than once in different entry forms, **When** the playlist is generated, **Then** that video appears only once, at its first occurrence position.
7. **Given** a generated playlist link, **When** the visitor copies it or opens it, **Then** the link can be copied to the clipboard or opened on YouTube in a new browser tab.

---

### User Story 3 - Browse videos via embedded Invidious and add the current video (Priority: P2)

On the playlist builder page, the visitor activates a button that opens embedded Invidious mode. In this mode the page provides an in-page search/browse list powered by the selected public Invidious instance and an embedded Invidious player in a frame. The visitor can change the Invidious host from a list of public Invidious instances provided by Invidious itself, choose a video from the search/browse results, play it in the embedded player, and use a button to add that currently selected/playing video directly to the playlist. The playlist list and generated playlist link update immediately while the title is preserved.

**Why this priority**: It streamlines discovering and adding videos without leaving the tool. Manual playlist generation remains fully useful without it, so it is an enhancement over the core form.

**Independent Test**: With a title entered (and optionally some existing entries), open embedded Invidious mode, switch to another Invidious host from the list, search or browse videos, select a video to play in the embedded player, press the add-current-video button, and verify the video appears in the playlist list and that the generated playlist link now includes it with the title intact.

**Acceptance Scenarios**:

1. **Given** the visitor is on the playlist builder page, **When** they activate the button to open embedded Invidious mode, **Then** the page displays an embedded Invidious player in a frame together with an in-page search/browse interface for the selected public Invidious instance.
2. **Given** embedded Invidious mode is open, **When** the visitor opens the Invidious host selector, **Then** it lists public Invidious instances sourced from Invidious's official public instances list, marks the active host, and selecting another listed host switches the embedded mode to that host.
3. **Given** the visitor enters a search or browses results in embedded Invidious mode, **When** they select a video from the results, **Then** that video loads in the embedded Invidious player as the current video.
4. **Given** a video is loaded in the embedded Invidious player, **When** the visitor presses the add-current-video button, **Then** that video is appended to the playlist list and the playlist link is updated immediately to include it, preserving the title and existing order.
5. **Given** no video is loaded in the embedded Invidious player, **When** the visitor presses the add-current-video button, **Then** nothing is added and a clear message explains that a video must be selected first.
6. **Given** the current embedded video is already in the playlist, **When** the visitor presses the add-current-video button, **Then** no duplicate is added and a clear message indicates the video is already present.
7. **Given** the visitor has entered a title, playlist entries, and selected an Invidious host, **When** they close and later reopen embedded Invidious mode, **Then** the title, entry list, generated playlist link, and selected host are preserved.
8. **Given** the selected Invidious instance cannot load, does not allow its search/browse interface to be used, or cannot play the selected video, **When** the problem is detected, **Then** the visitor sees a clear explanation, has an option to choose another listed Invidious instance, has an option to open YouTube in a new tab, and can continue using the manual playlist form.

---

### Edge Cases

- **Empty or whitespace-only title**: generation is blocked with a visible validation message.
- **Empty video list**: generation is blocked with a visible validation message.
- **Invalid entries mixed with valid entries**: invalid entries are identified and excluded; valid entries are still included in order.
- **Non-YouTube URLs or malformed video IDs**: treated as invalid entries and excluded; a YouTube playlist URL without a single video identifier is treated as unsupported and explained.
- **Duplicate videos in different formats**: the same video ID is included only once at its first occurrence.
- **Titles with special characters, punctuation, emoji, or non-Latin scripts**: title text is preserved unchanged in the generated playlist link.
- **Very long titles or very large video lists**: if the resulting playlist link would exceed practical browser or YouTube URL limits, the tool informs the visitor instead of presenting a broken or silently truncated link, and keeps the entered title and list so the visitor can shorten it.
- **Unavailable, private, or deleted videos**: the tool does not verify video availability or visibility through YouTube; it includes syntactically valid video IDs and relies on YouTube or the selected Invidious instance to display availability.
- **Search returns no results**: the search/browse interface shows a clear "no results" empty state rather than an error or stale list.
- **Search or browse request is loading or fails**: a visible loading state is shown while waiting; on failure, a clear error with a retry action is shown and the manual form remains functional.
- **Selected Invidious instance unavailable, blocks framing, does not allow browser API access, or fails playback**: the visitor receives a clear fallback message, can choose another listed Invidious instance or open YouTube in a new tab, and the manual form remains functional.
- **Official public Invidious instance list unavailable or empty**: the host selector shows a clear error and a way to retry; no fabricated hosts are offered and the manual form remains functional.
- **Switching Invidious host**: the embedded mode switches to the newly selected instance while the playlist title, entries, and generated link are preserved; any video that cannot be loaded from the new host is not silently treated as the current video.
- **No video selected in embedded mode, or current video cannot be determined**: adding is refused with an explanatory message; no invalid entry is inserted.
- **Repeated add clicks for the same embedded video**: no duplicates are added.
- **Page reload**: entered title, list, generated link, and selected Invidious host are not persisted and reset for a fresh session.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The site MUST be publishable as static pages on GitHub Pages and MUST require no server-side runtime for any feature.
- **FR-002**: The home page MUST list every tool in the catalog with its name, description, and a link to that tool's dedicated page.
- **FR-003**: Each tool MUST have its own dedicated static page.
- **FR-004**: All pages MUST share one central site identity and visual theme so the portfolio has a consistent appearance and navigation.
- **FR-005**: Adding a new tool MUST require only adding that tool's page and registering its name, description, and page location in one catalog source, after which the tool appears on the home page and is reachable without altering the shared theme or layout.
- **FR-006**: The playlist builder tool page MUST provide a form that accepts a playlist title and an arbitrary list of YouTube links or video IDs.
- **FR-007**: The form MUST accept multiple entries supplied on separate lines or separated by commas, and MUST accept full YouTube links in watch, short-link, Shorts, embed, and live forms—including links carrying timestamps or other query parameters—as well as bare YouTube video IDs.
- **FR-008**: The tool MUST produce one YouTube playlist link that contains all valid listed videos in the order entered and sets the playlist title to the entered title.
- **FR-009**: The tool MUST clearly identify invalid entries, exclude them from the playlist, and continue generating a playlist when at least one valid video and a non-empty title remain.
- **FR-010**: The tool MUST deduplicate videos by video identifier while preserving the first occurrence position.
- **FR-011**: The tool MUST block playlist generation and show visible validation messages when the title is empty/whitespace-only or when no valid video entries exist.
- **FR-012**: The generated playlist link MUST stay consistent with the current title and ordered video list, updating when entries are added from embedded Invidious mode or when inputs change.
- **FR-013**: The tool MUST offer a control to copy the generated playlist link and a control to open it on YouTube in a new browser tab.
- **FR-014**: The tool page MUST provide a button that opens embedded Invidious mode, displaying an embedded Invidious player in a frame and an in-page search/browse interface served by the selected public Invidious instance.
- **FR-015**: The tool MUST provide an Invidious host selector that lists public HTTPS Invidious instances sourced from Invidious's official public instances list, indicates the active instance, and switches embedded mode to a selected instance while preserving the playlist title, entries, and generated link.
- **FR-016**: If the official public Invidious instance list cannot be loaded, the host selector MUST show a clear error and a way to retry, and the manual playlist form MUST remain usable.
- **FR-017**: The search/browse interface MUST let the visitor search or browse videos through the selected Invidious instance, display the results in the page, and load the video selected from the results into the embedded Invidious player as the current video.
- **FR-018**: The search/browse interface MUST visibly indicate loading, empty-results, and error states; errors MUST offer a retry action and MUST NOT disable the manual playlist form.
- **FR-019**: While embedded Invidious mode is active, the tool MUST provide a button that adds the currently selected/playing video tracked by the tool directly to the playlist.
- **FR-020**: When a video is added from embedded Invidious mode, the tool MUST append it to the playlist list, preserve the title and existing entries, immediately update the generated playlist link, and refuse duplicates.
- **FR-021**: When no video is currently loaded in the embedded player, or the current video cannot be determined, the tool MUST refuse to add an entry and explain why.
- **FR-022**: Opening, closing, or reopening embedded Invidious mode MUST preserve the current title, playlist entries, generated playlist link, and selected Invidious host.
- **FR-023**: If the selected Invidious instance fails to load, is blocked from embedding, does not expose its search/browse interface to the browser, or fails video playback, the tool MUST show a clear message, offer a way to choose another listed instance, and provide a way to open YouTube in a new tab while keeping the manual form usable.
- **FR-024**: If a generated playlist link would exceed practical URL length limits, the tool MUST inform the visitor and MUST NOT present a broken or silently truncated link.
- **FR-025**: The site MUST NOT collect, transmit, or store user-entered titles or video lists on a server; embedded Invidious mode loads content directly from the selected public Invidious instance.
- **FR-026**: Every page and tool control, including the Invidious host selector and search/browse controls, MUST be operable by keyboard and MUST remain usable on both mobile-width and desktop-width viewports.
- **FR-027**: All form fields and selectors MUST have visible labels, and validation and status messages MUST be announced or otherwise made available to assistive technologies.
- **FR-028**: The tool MUST build a message with each search term on its own line and then append the current generated playlist link after a blank line, MUST show the message, and MUST offer a button that copies the message to the clipboard.

### Key Entities

- **Tool**: A webtool presented in the portfolio; has a name, a short description, a dedicated page location, and a position in the catalog.
- **Site identity/theme**: The shared name, description, visual styling, and navigation applied consistently to every page.
- **Playlist draft**: The user's current input; has a title, an ordered list of video entries, and a derived YouTube playlist link.
- **Video entry**: A single raw user entry or embedded selection; has its original text, a normalized YouTube video identifier when valid, and a validity status (valid, invalid, or duplicate).
- **Invidious instance (host)**: A public Invidious host offered for embedded browsing; has a host address or display name, availability/framing/API status when known, and whether it is the currently selected host.
- **Embedded Invidious view**: The in-page browsing session; has its selected Invidious instance, current search or browse query and result list, the current YouTube video identifier loaded in the embedded player, and availability status.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A visitor can view the complete catalog with every tool's name and description on the home page and reach any tool's page in at most two interactions.
- **SC-002**: Adding a new tool requires editing only its page and one catalog registration entry—no shared theme or layout changes—and the tool appears on the home page after the next publication.
- **SC-003**: A visitor can produce a shareable playlist link from a title and at least one valid video in under 30 seconds.
- **SC-004**: 100% of supported link formats and bare video IDs are normalized to the correct video, all valid videos appear exactly once in the entered order in the generated playlist link, and titles containing special characters or non-Latin text are preserved exactly.
- **SC-005**: From the playlist page, a visitor can open embedded Invidious mode, search or browse results from the selected instance, select a video, and add it to the playlist; the playlist list and link reflect the addition within 1 second without a page reload, and no duplicates are created.
- **SC-006**: Invalid entries and validation errors are explained to the user within 1 second, and no silently broken or truncated playlist link is ever presented.
- **SC-007**: The published site is fully reachable on GitHub Pages with zero broken internal page links or missing internal assets, and no server-side runtime is required.
- **SC-008**: Every page has no horizontal scrolling at viewport widths from 360 px through 1920 px, all interactive controls are reachable and operable by keyboard, and text meets WCAG 2.1 AA contrast.
- **SC-009**: When the official Invidious instance list cannot be loaded, or the selected instance is unavailable, blocks framing, or cannot display search results or video playback, the visitor receives an explanation within 5 seconds, can retry or choose another listed instance, can open YouTube externally, and can still use the manual playlist form.
- **SC-010**: The host selector exposes the public HTTPS instances returned by Invidious's official public instances list, marks the active host, and allows switching hosts in one selection while preserving the playlist title, entries, and generated link.
- **SC-011**: In embedded Invidious mode, a visitor can search or browse for a video, select it from the results, and add it to the playlist in no more than three actions after the search/browse results are visible, without leaving the tool page.
- **SC-012**: The shared theme follows the system prefers-color-scheme preference, switching to dark tokens when the visitor's system is set to dark.

## Assumptions

- GitHub Pages is the hosting target, and the site consists only of static files; there is no backend, database, user account system, authentication, or server-side storage.
- The choice between Jekyll and another static site generator is an implementation decision for planning, provided the chosen generator produces GitHub Pages-compatible output and supports a central theme configuration and catalog metadata.
- The initial catalog contains exactly one tool—the YouTube playlist builder—while the catalog and theme are structured so additional tools can be added later.
- Embedded browsing uses public Invidious instances instead of embedding YouTube's full website directly, because YouTube blocks its full site from being framed and cross-origin iframe addresses cannot be read. Invidious instance availability, framing behavior, API access, and video playback are controlled by third parties and may change over time.
- The list of public Invidious instances is obtained from Invidious's official public instances list (published by the Invidious project at `api.invidious.io/instances.json`) and is reachable from the visitor's browser.
- Not every public Invidious instance is guaranteed to support search/browse from the browser or embedded playback; instances that fail are handled with the fallback and host-switching behavior described in the requirements.
- The final generated playlist link remains a standard YouTube link (not an Invidious link), so it can be shared with any viewer; Invidious is used only for embedded discovery and playback.
- The generated playlist link is a shareable YouTube link that plays the listed videos under the given title without requiring sign-in or access to the visitor's YouTube account; it does not save or modify a permanent playlist in the visitor's YouTube library.
- Playlist generation happens entirely in the visitor's browser; the tool validates entry syntax but does not contact YouTube to verify whether videos are public, private, deleted, or region-restricted.
- "Arbitrary list" means the tool imposes no fixed small cap on the number of entries; practical browser or YouTube URL length limits are handled with the length-limit fallback described in FR-024.
- Visitors have network access to load the selected public Invidious instance and any video sources it uses. Using embedded Invidious mode contacts that third-party instance directly; no visitor account is required.
- UI text is in English, and users access the site through current desktop or mobile web browsers with JavaScript enabled.
- Titles, entries, generated links, and the selected Invidious host are session-only and reset when the page is reloaded.
