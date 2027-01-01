# Webtools Constitution

## Core Principles

### I. Static-First, Zero Backend

All pages MUST be published as static files built into `_site/` and served on GitHub Pages,
with no server-side runtime. Every tool MUST run entirely in the visitor's browser using
standard Web APIs and plain ES modules, with no build step for application JavaScript. The
repository MUST NOT contain API keys, tokens, private keys, or other secrets, and MUST NOT
collect, transmit, or store user-entered data on a server.

Rationale: Keeps hosting simple and free of operational and secret-management risk, and
guarantees that user data never leaves the visitor's browser.

### II. Central Configuration and Catalog Extensibility

Site identity and theme tokens MUST live in `src/_data/site.json`, and the tool catalog MUST
live in `src/_data/tools.json`. Each tool MUST have its own dedicated static page under
`src/tools/` using the shared base layout. Adding a tool MUST require only that page and one
catalog entry, with no changes to the shared layout or theme.

Rationale: A single source of truth for theme and catalog prevents drift across pages and
keeps the portfolio easy to extend.

### III. Accessibility, Responsive Layout, and Theme Consistency

Every page and control MUST be keyboard operable, have visible labels, and expose
validation and status messages to assistive technologies. Text MUST meet WCAG 2.1 AA
contrast in both light and dark themes, and every page MUST render without horizontal
scrolling from 360 px through 1920 px. The shared theme MUST follow the system
`prefers-color-scheme` preference; any page-specific palette MUST remain within its
declared scope and contrast rules.

Rationale: Makes the site usable on mobile and desktop by keyboard and assistive technology
users, in both light and dark environments.

### IV. Test-First Verification

Pure logic MUST have Node built-in test runner (`node --test`) unit tests, and user journeys
MUST have Playwright Chromium E2E tests. Automated tests MUST mock external endpoints and
MUST NOT depend on third-party service availability. `npm test` (unit tests, E2E tests, and
Eleventy build) MUST pass before merge, and CI MUST run the same verification on pull
requests.

Rationale: Deterministic, offline-capable tests catch regressions before publication and keep
third-party outages from breaking the build.

### V. Privacy and Safe Rendering

User-entered text and remote API strings MUST be rendered with DOM text APIs (`textContent`)
or auto-escaped templates, never raw `innerHTML`. URLs derived from user input MUST be
protocol-validated (`http:` or `https:`), video identifiers MUST be validated before use in
iframe URLs, and external links opening a new tab MUST use `rel="noopener noreferrer"`.
User input MUST remain in memory for the session only.

Rationale: Prevents script injection and side effects from untrusted URLs or third-party
content without introducing a backend.

## Additional Constraints (Security, Tooling, and Deployment)

- Stack: Eleventy 3.2.0 with Nunjucks, plain ES-module JavaScript, Node >= 22, and Playwright
  1.66.1 for verification. New runtime dependencies MUST be justified in the feature plan.
- Deployment: `.github/workflows/pages.yml` builds with `BASE_PATH=/webtools/`, uses least-
  privilege Pages permissions, and deploys `_site/` from `main` only. Pull requests MUST be
  verify-only.
- External boundaries: tools may contact only documented public endpoints (for example,
  YouTube links, Invidious's official public instances list, and the selected Invidious
  instance). Failures MUST produce clear user-facing fallbacks while keeping other tools
  usable.

## Development Workflow and Quality Gates

- Features MUST be governed by Spec Kit artifacts under `specs/` and `.specify/`, with
  requirements traced to tasks and tests before implementation.
- Before release, run `npm test` and `BASE_PATH=/webtools/ npm run build`, and confirm all
  internal links and assets resolve under both `/` and `/webtools/`.
- Every change MUST pass a security and privacy check: no secrets, no unsafe DOM sinks, no
  unvalidated user-controlled URLs, and no storage or analytics.

## Governance

This constitution supersedes conflicting local practices. Amendments MUST record their
rationale, follow semantic versioning (MAJOR for removing or redefining principles, MINOR for
new principles or materially expanded guidance, PATCH for clarifications), and include a
compliance check of existing code against the amended rules. Pull request reviews MUST verify
compliance with these principles; any intentional deviation MUST be justified in the
feature's `plan.md` before implementation.

**Version**: 1.0.0 | **Ratified**: 2026-12-31 | **Last Amended**: 2026-12-31
