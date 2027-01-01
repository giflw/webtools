# Feature Specification: Base64 Encoder/Decoder Tool with Matrix Green Accent

**Feature Branch**: `004-add-base64-tool`

**Created**: 2027-01-01

**Status**: Draft

**Input**: User description: "add base 64 encoder/decoder tool Use matrix green accent color"

## Clarifications

### Session 2027-01-01

- Q: Should the matrix green accent color apply to the entire site or only to the new Base64 tool? → A: Option B - New Base64 tool only (Playlist Builder keeps YouTube red; home stays monochrome).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Encode and decode Base64 text (Priority: P1)

A visitor opens a Base64 encoder/decoder tool from the catalog, enters text, chooses whether
to encode or decode, and sees the converted result immediately. Encoding turns ordinary text
into Base64; decoding turns valid Base64 back into the original text. Invalid Base64 input is
rejected with a clear explanation, and the result can be copied.

**Why this priority**: This is the primary tool requested. It must work independently of any
color changes.

**Independent Test**: Enter plain text, verify the Base64 output and copy it; switch to
decode with a valid Base64 string and verify the original text is restored; then enter invalid
Base64 and verify a clear error and no output.

**Acceptance Scenarios**:

1. **Given** the tool page is opened from the catalog, **When** the page renders, **Then** it
   shows a clearly labelled text input, an encode/decode choice, a result area, and a copy
   control using the shared site identity and navigation.
2. **Given** plain text is entered and encoding is selected, **When** the visitor uses the
   tool, **Then** the standard Base64 representation of the UTF-8 text is shown.
3. **Given** a valid Base64 string is entered and decoding is selected, **When** the visitor
   uses the tool, **Then** the original UTF-8 text is shown.
4. **Given** invalid Base64 input is entered and decoding is selected, **When** the visitor
   uses the tool, **Then** a clear error is shown and no decoded text is presented.
5. **Given** a result is shown, **When** the visitor activates the copy control, **Then** the
   exact result is copied to the clipboard and success is announced to assistive technology.
6. **Given** the visitor uses only the keyboard, **When** they operate the tool on mobile or
   desktop widths, **Then** all controls are reachable, labelled, and usable without
   horizontal scrolling.

---

### User Story 2 - Apply a matrix green accent color to the Base64 tool (Priority: P2)

The new Base64 encoder/decoder tool uses a matrix-inspired green accent color for its links,
buttons, and focus indicators while keeping accent text legible. All other pages keep their
existing accents.

**Why this priority**: The color choice is an explicit part of the request, but should not
block delivery of the Base64 tool.

**Independent Test**: View the Base64 tool page and assert the accent color is matrix green
with WCAG 2.1 AA accent text contrast, then confirm other pages keep their existing accents.

**Acceptance Scenarios**:

1. **Given** the Base64 tool page is viewed, **When** it renders, **Then** its links,
   buttons, and focus indicators use the matrix green accent color.
2. **Given** text is displayed on the matrix green accent background, **When** contrast is
   evaluated, **Then** it meets WCAG 2.1 AA requirements.
3. **Given** the home page or the YouTube Playlist Builder page is viewed, **When** it
   renders, **Then** its existing accent is unchanged (monochrome on the home page, YouTube
   red on the Playlist Builder).

---

### Edge Cases

- Empty input: encoding or decoding produces no result and no error (or neutral guidance).
- Non-ASCII, emoji, and non-Latin UTF-8 text: encoding and decoding preserve the exact text
  through a round trip.
- Leading or trailing whitespace around Base64 input: surrounding whitespace is ignored;
  internal invalid characters are rejected as invalid Base64.
- Invalid Base64 strings (wrong length, illegal characters, malformed padding): decoding is
  blocked with a clear error and no output.
- Very large inputs: the tool remains responsive or explains a practical size limit without
  silently truncating input or output.
- Clipboard permission denied: a fallback copy method or manual selection is offered and
  status is announced.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The catalog MUST include a dedicated Base64 encoder/decoder tool page with its
  name, description, and link, registered in the same catalog source as the other tools.
- **FR-002**: The tool MUST encode UTF-8 text into standard Base64.
- **FR-003**: The tool MUST decode valid standard Base64 back into UTF-8 text.
- **FR-004**: The tool MUST reject invalid Base64 input on decode with a visible validation
  message and MUST NOT present decoded output for invalid input.
- **FR-005**: The tool MUST offer a copy control for the current result with clipboard fallback
  and accessible status feedback.
- **FR-006**: The tool MUST provide visible labels, keyboard operability, and accessible
  status/error announcements, and MUST remain usable on both mobile and desktop widths.
- **FR-007**: The Base64 encoder/decoder tool MUST use a matrix-inspired green accent color
  for its links, buttons, and focus indicators; all other pages MUST keep their existing
  accents (monochrome on the home page, YouTube red on the Playlist Builder).

### Key Entities

- **Base64Conversion**: A visitor's conversion state; has input text, direction (encode or
  decode), derived output text, and any validation error.
- **AccentColor**: The matrix green accent color token and its paired accent text color used
  by the Base64 tool page.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A visitor can encode or decode a text sample and copy the result in under 15
  seconds.
- **SC-002**: 100% of valid UTF-8 text samples round-trip encode → decode to the exact
  original text, and 100% of malformed Base64 samples are rejected with an explanation and
  no decoded output.
- **SC-003**: The published site has zero broken internal links or missing assets under both
  root and project-path hosting.
- **SC-004**: The matrix green accent is applied consistently on the Base64 tool page and
  its accent text meets WCAG 2.1 AA contrast; other pages keep their existing accents.
- **SC-005**: All existing verification for the catalog and remaining tools continues to pass
  with no regressions.

## Assumptions

- Base64 uses the standard alphabet (RFC 4648) for UTF-8 text; URL-safe Base64, binary file
  upload, and line-wrapped MIME Base64 are out of scope for v1.
- Surrounding whitespace around a Base64 string is trimmed; other non-Base64 characters cause
  validation to fail.
- Input, output, and conversion direction are session-only and kept in memory; no storage,
  backend, analytics, or secrets are introduced.
- The home page's black-and-white inspired palette and the YouTube red accent on the
  Playlist Builder are retained; matrix green applies only to the Base64 tool.
