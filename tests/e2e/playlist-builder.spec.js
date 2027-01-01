import { test, expect } from "@playwright/test";

const ID_A = "dQw4w9WgXcQ";
const ID_B = "9bZkp7q19f0";

const buildExpectedUrl = (ids, title) =>
  `https://www.youtube.com/watch_videos?video_ids=${ids.join(",")}&title=${encodeURIComponent(title)}`;

test("playlist form shows labelled controls, help text, and neutral initial state", async ({ page }) => {
  await page.goto("/tools/playlist-builder/");

  await expect(page.getByRole("heading", { level: 1, name: "YouTube Playlist Builder" })).toBeVisible();
  const title = page.getByLabel("Playlist title");
  await expect(title).toBeVisible();
  await expect(title).toHaveAttribute("aria-describedby", "playlist-title-error");
  await expect(title).toHaveAttribute("aria-invalid", "false");
  const entries = page.getByLabel("YouTube links or video IDs");
  await expect(entries).toBeVisible();
  await expect(entries).toHaveAttribute(
    "aria-describedby",
    "playlist-entries-help playlist-entries-error",
  );
  await expect(entries).toHaveAttribute("aria-invalid", "false");
  await expect(page.locator("#playlist-title-error")).toBeHidden();
  await expect(page.locator("#playlist-entries-error")).toBeHidden();
  await expect(page.locator("#playlist-entries-help")).toContainText(/YouTube link.*per line/i);
  await expect(page.locator("#playlist-entries-help")).not.toContainText(/commas/i);
  await expect(page.locator("#playlist-entries-help")).toContainText(/Shorts/i);
  await expect(page.locator("#playlist-entries-help")).toContainText(/Invidious/i);
  const playlistCount = page.locator("#playlist-count");
  await expect(playlistCount).toHaveText("Playlist size: 0 videos");
  await expect(playlistCount).toHaveAttribute("role", "status");

  const invalidSummary = page.locator("#invalid-entries");
  await expect(invalidSummary).toHaveAttribute("role", "status");
  await expect(invalidSummary).toHaveAttribute("aria-live", "polite");
  await expect(invalidSummary).toHaveAttribute("aria-atomic", "true");
  const duplicateSummary = page.locator("#duplicate-entries");
  await expect(duplicateSummary).toHaveAttribute("role", "status");
  await expect(duplicateSummary).toHaveAttribute("aria-live", "polite");
  await expect(duplicateSummary).toHaveAttribute("aria-atomic", "true");

  await expect(page.getByRole("button", { name: "Generate playlist" })).toHaveCount(0);
  await expect(page.locator("#playlist-result")).toHaveCount(0);
  await expect(page.locator("#playlist-preview")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Open playlist in iframe" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Browse YouTube (Invidious)" })).toHaveCount(0);
  await expect(page.locator("#embedded-toggle")).toHaveCount(0);
  await expect(page.locator("#embedded-panel")).toBeVisible();

  // Generated link and message now live inside "Build your playlist"
  await expect(page.locator("#result-guidance")).toHaveText(
    "Enter a title and at least one video to generate a playlist link.",
  );
  await expect(page.locator("#result-content")).toBeHidden();
  await expect(page.getByRole("button", { name: "Copy playlist link" })).toBeHidden();
  await expect(page.getByRole("link", { name: "Open on YouTube" })).toBeHidden();
  await expect(page.locator("#message")).toBeHidden();
  await expect(page.getByRole("button", { name: "Copy message" })).toBeHidden();
  await expect(page.locator("#playlist-errors")).toBeHidden();
});

test("playlist form builds one playlist link live, reports invalid and duplicate entries, and supports copy/open", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.__clipboardText = null;
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text) => {
          window.__clipboardText = text;
        },
      },
    });
  });

  await page.route("https://api.invidious.io/instances.json?sort_by=type,users", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" }));

  await page.goto("/tools/playlist-builder/");

  const title = page.getByLabel("Playlist title");
  const entries = page.getByLabel("YouTube links or video IDs");
  const playlistUrl = page.getByLabel("Generated playlist link");

  await title.fill("Road Trip 🚗");
  await entries.fill(
    [
      `https://www.youtube.com/watch?v=${ID_A}&t=42s`,
      `https://youtu.be/${ID_B}?si=test`,
      `https://www.youtube.com/shorts/${ID_A}`,
      ID_A,
      "not-a-video-link",
    ].join("\n"),
  );

  const expectedUrl = buildExpectedUrl([ID_A, ID_B], "Road Trip 🚗");
  await expect(playlistUrl).toBeVisible();
  await expect(playlistUrl).toHaveValue(expectedUrl);
  await expect(page.locator("#playlist-count")).toHaveText("Playlist size: 2 videos");

  const invalidSummary = page.locator("#invalid-entries");
  await expect(invalidSummary).toBeVisible();
  await expect(invalidSummary).toContainText("Invalid entries (excluded)");
  await expect(invalidSummary).toContainText("not-a-video-link");
  await expect(invalidSummary).toContainText("Not a recognized YouTube link or video ID");

  const duplicateSummary = page.locator("#duplicate-entries");
  await expect(duplicateSummary).toBeVisible();
  await expect(duplicateSummary).toContainText("Duplicate entries (ignored)");
  await expect(duplicateSummary.locator("li")).toHaveCount(2);
  await expect(duplicateSummary).toContainText(`https://www.youtube.com/shorts/${ID_A}`);

  const copyButton = page.getByRole("button", { name: "Copy playlist link" });
  await copyButton.click();
  await expect(page.locator("#playlist-status")).toHaveText("Playlist link copied.");
  expect(await page.evaluate(() => window.__clipboardText)).toBe(expectedUrl);

  const openLink = page.getByRole("link", { name: "Open on YouTube" });
  await expect(openLink).toBeVisible();
  await expect(openLink).toHaveAttribute("href", expectedUrl);
  await expect(openLink).toHaveAttribute("target", "_blank");
  expect(await openLink.getAttribute("rel")).toContain("noopener");
  expect(await openLink.getAttribute("rel")).toContain("noreferrer");
});

test("playlist form blocks missing title, no valid videos, and overlong links live while preserving input", async ({
  page,
}) => {
  await page.route("https://api.invidious.io/instances.json?sort_by=type,users", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" }));

  await page.goto("/tools/playlist-builder/");

  const title = page.getByLabel("Playlist title");
  const entries = page.getByLabel("YouTube links or video IDs");
  const playlistUrl = page.getByLabel("Generated playlist link");
  const errors = page.locator("#playlist-errors");

  await title.fill("Valid Title");
  await entries.fill(ID_A);
  await expect(playlistUrl).toHaveValue(buildExpectedUrl([ID_A], "Valid Title"));

  await title.fill("   ");
  await expect(errors).toBeVisible();
  await expect(errors).toHaveAttribute("role", "alert");
  await expect(errors).toContainText("Enter a playlist title.");
  await expect(title).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#playlist-title-error")).toBeVisible();
  await expect(page.locator("#playlist-title-error")).toHaveText("Enter a playlist title.");
  await expect(entries).toHaveAttribute("aria-invalid", "false");
  await expect(page.locator("#playlist-entries-error")).toBeHidden();
  await expect(page.locator("#result-content")).toBeHidden();
  await expect(page.getByRole("button", { name: "Copy playlist link" })).toBeHidden();
  await expect(page.getByRole("link", { name: "Open on YouTube" })).toBeHidden();

  await title.fill("Only Invalid");
  await entries.fill("not-a-video-link");
  await expect(errors).toContainText("Add at least one valid YouTube link or video ID.");
  await expect(title).toHaveAttribute("aria-invalid", "false");
  await expect(page.locator("#playlist-title-error")).toBeHidden();
  await expect(entries).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#playlist-entries-error")).toBeVisible();
  await expect(page.locator("#playlist-entries-error")).toHaveText(
    "Add at least one valid YouTube link or video ID.",
  );
  await expect(page.locator("#invalid-entries")).toContainText("not-a-video-link");
  await expect(page.locator("#result-content")).toBeHidden();

  const longTitle = "a".repeat(2100);
  await title.fill(longTitle);
  await entries.fill(ID_A);
  await expect(errors).toContainText("The playlist link is too long. Remove some videos or shorten the title.");
  await expect(entries).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#playlist-entries-error")).toContainText(
    "The playlist link is too long. Remove some videos or shorten the title.",
  );
  await expect(page.locator("#result-content")).toBeHidden();
  await expect(title).toHaveValue(longTitle);
  await expect(entries).toHaveValue(ID_A);
});

test("playlist form is keyboard operable and clear resets the draft", async ({ page }) => {
  await page.route("https://api.invidious.io/instances.json?sort_by=type,users", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" }));

  await page.goto("/tools/playlist-builder/");

  const title = page.getByLabel("Playlist title");
  const entries = page.getByLabel("YouTube links or video IDs");
  const playlistUrl = page.getByLabel("Generated playlist link");

  await title.focus();
  await page.keyboard.type("Keyboard Mix");
  await page.keyboard.press("Tab");
  await expect(entries).toBeFocused();
  await page.keyboard.type(ID_A);

  await expect(playlistUrl).toHaveValue(buildExpectedUrl([ID_A], "Keyboard Mix"));
  await expect(page.locator("#playlist-count")).toHaveText("Playlist size: 1 video");

  await page.getByRole("button", { name: "Clear playlist" }).click();
  await expect(title).toHaveValue("");
  await expect(entries).toHaveValue("");
  await expect(page.locator("#playlist-count")).toHaveText("Playlist size: 0 videos");
  await expect(page.locator("#result-content")).toBeHidden();
  await expect(page.locator("#result-guidance")).toBeVisible();
  await expect(page.locator("#playlist-errors")).toBeHidden();
  await expect(title).toBeFocused();
});

const INSTANCES_URL = "https://api.invidious.io/instances.json?sort_by=type,users";

test("message lists video titles for each entry and appends the playlist link after a blank line, and Copy message copies it", async ({ page }) => {
  await page.addInitScript(() => {
    window.__clipboardText = null;
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text) => {
          window.__clipboardText = text;
        },
      },
    });
  });

  await page.route(INSTANCES_URL, (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([["alpha.invidious.test", {
        type: "https", uri: "https://alpha.invidious.test", api: true, cors: true,
      }]]),
    }),
  );
  await page.route("**/api/v1/search*", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([
        { type: "video", videoId: ID_B, title: "Alpha Lofi One", author: "Channel", lengthSeconds: 60 },
      ]),
    }),
  );

  await page.goto("/tools/playlist-builder/");

  const title = page.getByLabel("Playlist title");
  const entries = page.getByLabel("YouTube links or video IDs");
  await title.fill("Road Trip");
  await entries.fill(["lofi", ID_A].join("\n"));

  await expect(page.locator("#invidious-search-form")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Search", exact: true })).toHaveCount(0);

  await page.getByRole("button", { name: `Add ${ID_B} to playlist` }).click();

  // Adding the search result replaces the original "lofi" term line with the video URL.
  const expectedLink = buildExpectedUrl([ID_B, ID_A], "Road Trip");
  await expect(page.getByLabel("Generated playlist link")).toHaveValue(expectedLink);
  await expect(entries).toHaveValue(`https://www.youtube.com/watch?v=${ID_B}\n${ID_A}`);

  const message = page.locator("#message");
  await expect(message).toBeVisible();
  expect(await message.locator("#message-text").textContent()).toBe(
    `Alpha Lofi One\n${ID_A}\n\n${expectedLink}`,
  );

  const copyMessage = page.getByRole("button", { name: "Copy message" });
  await copyMessage.click();
  await expect(page.locator("#playlist-status")).toHaveText("Message copied.");
  expect(await page.evaluate(() => window.__clipboardText)).toBe(
    `Alpha Lofi One\n${ID_A}\n\n${expectedLink}`,
  );
});

test("Share button reveals Copy, WhatsApp, Telegram, and Email and shares the video-title message", async ({ page }) => {
  await page.addInitScript(() => {
    window.__clipboardText = null;
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text) => {
          window.__clipboardText = text;
        },
      },
    });
  });

  await page.route(INSTANCES_URL, (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" }));

  await page.goto("/tools/playlist-builder/");
  await expect(page.locator("#share-control")).toBeHidden();

  await page.getByLabel("Playlist title").fill("Road Trip");
  await page.getByLabel("YouTube links or video IDs").fill(ID_A);
  const expectedMessage = `${ID_A}\n\n${buildExpectedUrl([ID_A], "Road Trip")}`;
  await expect(page.locator("#message-text")).toHaveText(expectedMessage);

  const shareButton = page.getByRole("button", { name: "Share" });
  await expect(shareButton).toBeVisible();
  await shareButton.click();
  await expect(shareButton).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("button", { name: "Copy", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "WhatsApp" })).toHaveAttribute(
    "href",
    `https://wa.me/?text=${encodeURIComponent(expectedMessage)}`,
  );
  await expect(page.getByRole("link", { name: "Telegram" })).toHaveAttribute(
    "href",
    `https://t.me/share/url?text=${encodeURIComponent(expectedMessage)}`,
  );
  await expect(page.getByRole("link", { name: "Email" })).toHaveAttribute(
    "href",
    `mailto:?subject=${encodeURIComponent("Road Trip")}&body=${encodeURIComponent(expectedMessage)}`,
  );

  await page.keyboard.press("Escape");
  await expect(page.locator("#share-menu")).toBeHidden();
  await expect(shareButton).toBeFocused();

  await shareButton.click();
  await page.getByRole("button", { name: "Copy", exact: true }).click();
  await expect(page.locator("#share-menu")).toBeHidden();
  await expect(page.locator("#playlist-status")).toHaveText("Message copied.");
  expect(await page.evaluate(() => window.__clipboardText)).toBe(expectedMessage);
});

test("per-entry Play/Stop controls show an inline YouTube embed inside the entry box and Remove deletes the entry line", async ({ page }) => {
  await page.route(INSTANCES_URL, (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" }));

  await page.goto("/tools/playlist-builder/");

  const title = page.getByLabel("Playlist title");
  const entries = page.getByLabel("YouTube links or video IDs");
  await title.fill("My Mix");
  await entries.fill([ID_A, ID_B].join("\n"));

  const entryList = page.locator("#entry-list");
  const items = entryList.locator(".entry-item");
  await expect(items).toHaveCount(2);
  await expect(page.locator("#entry-player-wrap")).toHaveCount(0);

  const firstItem = items.nth(0);
  const secondItem = items.nth(1);
  await expect(firstItem.locator(".entry-thumb")).toHaveAttribute("src", `https://i.ytimg.com/vi/${ID_A}/mqdefault.jpg`);
  await expect(secondItem.locator(".entry-thumb")).toHaveAttribute("src", `https://i.ytimg.com/vi/${ID_B}/mqdefault.jpg`);
  // Thumbnail is shown to the left of the text within the row.
  await expect(firstItem.locator(".entry-row .entry-thumb + .entry-item-label")).toHaveCount(1);

  const playA = page.getByRole("button", { name: `Play ${ID_A}` });
  await playA.click();
  const inlineFrame = firstItem.locator("iframe.entry-player-frame");
  await expect(inlineFrame).toBeVisible();
  await expect(inlineFrame).toHaveAttribute("src", `https://www.youtube.com/embed/${ID_A}?autoplay=1`);
  await expect(secondItem.locator("iframe.entry-player-frame")).toHaveCount(0);
  await expect(page.getByRole("button", { name: `Stop ${ID_A}` })).toBeVisible();

  await page.getByRole("button", { name: `Stop ${ID_A}` }).click();
  await expect(firstItem.locator("iframe.entry-player-frame")).toHaveCount(0);
  await expect(playA).toBeVisible();

  await page.getByRole("button", { name: `Remove ${ID_A} from playlist` }).click();
  await expect(entries).toHaveValue(ID_B);
  await expect(entryList.locator(".entry-item")).toHaveCount(1);
  await expect(page.getByLabel("Generated playlist link")).toHaveValue(
    buildExpectedUrl([ID_B], "My Mix"),
  );
});
