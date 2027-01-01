# Feature Specification: Remove Source View Tool

**Feature Branch**: `003-remove-source-view`

**Created**: 2027-01-01

**Status**: Draft

**Input**: User description: "remove source view tool"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Remove the Source View tool from the portfolio (Priority: P1)

A visitor sees only the tools the site intends to offer. The Source View tool is no longer
listed in the catalog and its dedicated page is no longer part of the published site, while
the remaining tools and the site's identity continue to work unchanged.

**Why this priority**: This is the sole requested change. Removing an unwanted tool keeps the
portfolio focused and avoids exposing an unused capability.

**Independent Test**: Open the catalog home page, verify no Source View entry appears and
every remaining tool's page opens, then confirm no source view page or functionality is
present in the published site.

**Acceptance Scenarios**:

1. **Given** the site is published, **When** a visitor opens the catalog home page, **Then**
   only the remaining tools are listed and no Source View entry appears.
2. **Given** the Source View tool was previously offered, **When** a visitor requests its
   former dedicated page address, **Then** that address no longer provides a tool page,
   form, or source-view functionality.
3. **Given** a visitor uses a remaining tool, **When** they interact with it, **Then** it
   behaves exactly as before with the same shared theme, navigation, and features.
4. **Given** the site is rebuilt and published, **When** a visitor opens any remaining page,
   **Then** all internal links and assets load with zero broken references.

---

### Edge Cases

- Stale bookmarks or third-party links to the former Source View address: remaining pages
  contain no links to it, and the address no longer offers source-view functionality.
- Previously cached catalog content: after republication and a fresh load, the updated
  catalog is shown without the removed tool.
- Documentation or help text mentioning the removed tool: no published page or catalog text
  advertises Source View.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The catalog home page MUST NOT list the Source View tool.
- **FR-002**: The published site MUST NOT include a dedicated Source View page, form, or
  source-view functionality.
- **FR-003**: The remaining catalog tools and their dedicated pages MUST continue to work
  with the same behavior, links, and shared theme/navigation.
- **FR-004**: The home page's black-and-white inspired palette MUST remain in effect after
  the tool removal.
- **FR-005**: Removing the tool MUST NOT introduce broken internal links or missing assets
  in the published site, including under the GitHub Pages project path.
- **FR-006**: Published documentation describing the site's tools MUST NOT advertise the
  removed Source View tool.

### Key Entities

- **Tool catalog**: The set of tools listed on the home page with their name, description,
  and dedicated page address; after removal it contains only the remaining tools.
- **Published site**: The static pages and assets served after publication; excludes the
  Source View page and its dedicated assets.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of catalog entries shown on the home page correspond to reachable tool
  pages, and zero Source View entries are shown.
- **SC-002**: The former Source View address is not part of the published site's tool pages.
- **SC-003**: The published site has zero broken internal links or missing assets, under
  both root and project-path hosting.
- **SC-004**: All existing verification for the remaining tools continues to pass with no
  regressions.

## Assumptions

- This request removes only the Source View tool; the home page's black-and-white inspired
  palette is an independent change and is retained.
- The YouTube Playlist Builder remains in the catalog unchanged, including its manual form,
  embedded Invidious browsing, and message-building behavior.
- The site remains static with no backend, storage, analytics, or secrets.
