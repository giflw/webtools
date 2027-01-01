# Feature Specification: Share Button with Copy, WhatsApp, Telegram, and Email

**Feature Branch**: `010-share-button`

**Created**: 2027-01-01

**Status**: Draft

**Input**: User description: "add a share button that shows options to shared via copy, WhatsApp, telegram, or email"

## Clarifications

### Session 2027-01-01

- Q: Where should the Share control appear? → A: Option A - In the YouTube Playlist Builder near
  the generated link/message.
- Q: What content should be shared? → A: Custom - Build the message from each playlist entry's
  video description (title) instead of search terms, followed by a blank line and the generated
  playlist link, and share that message.
- Additional scope: Remove the standalone search term input from "Discover with Invidious"
  because search can be done directly from the playlist entry list.
- Q: Where should the video title for a playlist entry come from when the visitor typed a bare
  video ID or link without selecting it from Invidious results? → A: Option A - Use known titles
  from discovered/added videos; fall back to the video ID or original entry text when unknown.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Share content through the preferred channel (Priority: P1)

A visitor sees a **Share** button next to the generated link/message in the YouTube Playlist
Builder that opens four sharing options: **Copy**, **WhatsApp**, **Telegram**, and **Email**.
The shared message lists the title of each playlist entry on its own line, followed by a blank
line and the generated playlist link. Choosing an option shares that message through the chosen
channel without sending data to any project-owned server. The standalone search term input is
removed from "Discover with Invidious", since searching is driven from the playlist entry list.

**Why this priority**: Lets visitors distribute their result directly through the channels they
already use, in one click after opening the share menu.

**Independent Test**: With a title and valid entries available, verify the message shows each
entry's video title on its own line followed by a blank line and the playlist link; activate
**Share**, verify the four options, choose **Copy** and confirm the exact message is copied, and
verify **Discover with Invidious** no longer has a standalone search term input.

**Acceptance Scenarios**:

1. **Given** shareable content is available, **When** the visitor activates **Share**, **Then**
   a menu or dialog shows options **Copy**, **WhatsApp**, **Telegram**, and **Email**, each with
   an accessible label.
2. **Given** the visitor chooses **Copy**, **When** copying runs, **Then** the exact shareable
   content is copied to the clipboard (with a fallback if clipboard access fails) and success or
   failure is announced.
3. **Given** the visitor chooses **WhatsApp**, **Telegram**, or **Email**, **When** the option
   is activated, **Then** the corresponding prefilled share target opens (a new tab for web
   services, the visitor's mail client for email) without losing the current tool state.
4. **Given** no shareable content is available, **When** the page renders, **Then** the **Share**
   control is hidden or disabled and no empty share target is offered.
5. **Given** the visitor uses only the keyboard, **When** they open the **Share** menu and
   choose an option, **Then** every control is reachable, labelled, and operable with visible
   focus; Escape closes the menu.
6. **Given** "Discover with Invidious" is displayed, **When** it renders, **Then** no standalone
   search term input or **Search** button is present, while per-unrecognized-line searches and
   trending browsing remain available.

---

### Edge Cases

- Very long share content: URL-based services handle long text gracefully (or fall back to
  copying), with clear feedback and no silent truncation of the generated link.
- Special characters, emoji, and non-Latin text in titles or messages: content is encoded
  correctly for WhatsApp, Telegram, and email URLs.
- Clipboard permission denied: a manual copy fallback is offered and status is announced.
- Pop-up blocked when opening an external share target: a clear message explains what happened
  and offers copy as an alternative.
- Unknown video titles: when a playlist entry's title is unknown (for example a bare ID typed
  directly), the entry's video identifier or original text is used in the message line instead.
- Localization: Share button, option labels, status messages, and any new Invidious labels are
  translated in `en`, `pt`, and `es` using the existing per-language JSON resources.
- Responsive layout: the share menu fits without horizontal scrolling from 360 px through
  1920 px in all supported languages.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A **Share** control MUST be placed in the YouTube Playlist Builder next to the
  generated link and message.
- **FR-002**: The displayed message and the share action MUST use a message built from each
  playlist entry's video description (title) on its own line, followed by a blank line and the
  current generated playlist link; unrecognized search terms MUST NOT appear as message lines.
  When no title is known for an entry (for example a bare ID typed directly), its video
  identifier or original entry text MUST be used instead; no extra external lookup is required.
- **FR-003**: Activating **Share** MUST reveal exactly four options: **Copy**, **WhatsApp**,
  **Telegram**, and **Email**, with accessible labels.
- **FR-004**: **Copy** MUST copy the exact shareable content using the clipboard API with a
  manual fallback and an ARIA live status announcement.
- **FR-005**: **WhatsApp**, **Telegram**, and **Email** MUST open prefilled share targets with
  the encoded content, and web targets MUST use `rel="noopener noreferrer"`.
- **FR-006**: When no shareable content is available, the **Share** control MUST be hidden or
  disabled and MUST NOT open empty share targets.
- **FR-007**: The **Share** control, its options, and its status messages MUST be keyboard
  operable, dismissible with Escape, localized in `en`, `pt`, and `es`, responsive from 360 px
  through 1920 px, and meet WCAG 2.1 AA contrast.
- **FR-008**: The standalone search term input and its **Search** button MUST be removed from
  "Discover with Invidious"; searching MUST continue to be driven by unrecognized lines in the
  playlist entry list, and trending browsing MUST remain available.

### Key Entities

- **Share control**: The button revealing the four sharing options and its open/closed state.
- **Share content (video-title message)**: The message listing each playlist entry's video
  title on its own line, followed by a blank line and the generated playlist link.
- **Share option**: One of `copy`, `whatsapp`, `telegram`, or `email`, with a localized label and
  a target action.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: With shareable content available, the **Share** control reveals all four options
  within 1 second, and **Copy** reproduces the exact share content on the clipboard.
- **SC-002**: Choosing **WhatsApp**, **Telegram**, or **Email** opens a correctly encoded
  prefilled share target with no loss of tool state.
- **SC-003**: No share target is offered when shareable content is empty, and no data is sent to
  any project-owned backend.
- **SC-004**: The message lists one video title per playlist entry followed by a blank line and
  the playlist link, and "Discover with Invidious" has no standalone search term input.
- **SC-005**: All existing and updated verification passes with no regressions, full keyboard
  accessibility, localized labels in `en`, `pt`, and `es`, and no horizontal scrolling at
  360–1920 px.

## Assumptions

- Copy uses the browser clipboard API with a selectable-text fallback; no storage, analytics,
  backend, or secrets are introduced.
- External share targets use well-known public endpoints (`wa.me`, `t.me/share/url`, `mailto:`)
  opened by the visitor's browser; no visitor data is sent to any project-owned server.
- Labels and status messages are added to the existing `en`, `pt`, and `es` JSON translation
  resources for the affected scope, including replacing the old search-terms message help text.
- Menu behavior follows the accessible disclosure pattern (button with `aria-expanded`, options
  in a menu/region, Escape to close, focus returned to the Share button on close).
