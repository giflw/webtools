import { test, expect } from "@playwright/test";

const ID_A = "dQw4w9WgXcQ";
const ID_B = "9bZkp7q19f0";

const buildExpectedUrl = (ids, title) =>
  `https://www.youtube.com/watch_videos?video_ids=${ids.join(",")}&title=${encodeURIComponent(title)}`;

test("playlist form shows labelled controls, help text, and neutral initial state", async ({ page }) => {
  await page.goto("/tools/playlist-builder/");

  await expect(page.getByRole("heading", { level: 1, name: "YouTube Playlist Builder" })).toBeVisible();
  await expect(page.getByLabel("Playlist title")).toBeVisible();
  const entries = page.getByLabel("YouTube links or video IDs");
  await expect(entries).toBeVisible();
  await expect(entries).toHaveAttribute("aria-describedby", "playlist-entries-help");
  await expect(page.locator("#playlist-entries-help")).toContainText(/one YouTube link or video ID per line/i);
  await expect(page.locator("#playlist-entries-help")).toContainText(/commas/i);
  await expect(page.locator("#playlist-entries-help")).toContainText(/Shorts/i);

  await expect(page.locator("#result-guidance")).toHaveText(
    "Enter a title and at least one video to generate a playlist link.",
  );
  await expect(page.locator("#result-content")).toBeHidden();
  await expect(page.getByRole("button", { name: "Copy playlist link" })).toBeHidden();
  await expect(page.getByRole("link", { name: "Open on YouTube" })).toBeHidden();
  await expect(page.locator("#playlist-errors")).toBeHidden();
});

test("manual form builds one playlist link live, reports invalid and duplicate entries, and supports copy/open", async ({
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

  await page.getByRole("button", { name: "Generate playlist" }).click();
  await expect(page.locator("#playlist-result")).toBeFocused();
  await expect(playlistUrl).toHaveValue(expectedUrl);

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

test("manual form blocks missing title, no valid videos, and overlong links while preserving input", async ({
  page,
}) => {
  await page.goto("/tools/playlist-builder/");

  const title = page.getByLabel("Playlist title");
  const entries = page.getByLabel("YouTube links or video IDs");
  const playlistUrl = page.getByLabel("Generated playlist link");
  const errors = page.locator("#playlist-errors");
  const generate = page.getByRole("button", { name: "Generate playlist" });

  await title.fill("Valid Title");
  await entries.fill(ID_A);
  await expect(playlistUrl).toHaveValue(buildExpectedUrl([ID_A], "Valid Title"));

  await title.fill("   ");
  await generate.click();
  await expect(errors).toBeVisible();
  await expect(errors).toHaveAttribute("role", "alert");
  await expect(errors).toContainText("Enter a playlist title.");
  await expect(page.locator("#result-content")).toBeHidden();
  await expect(page.getByRole("button", { name: "Copy playlist link" })).toBeHidden();
  await expect(page.getByRole("link", { name: "Open on YouTube" })).toBeHidden();

  await title.fill("Only Invalid");
  await entries.fill("not-a-video-link");
  await generate.click();
  await expect(errors).toContainText("Add at least one valid YouTube link or video ID.");
  await expect(page.locator("#invalid-entries")).toContainText("not-a-video-link");
  await expect(page.locator("#result-content")).toBeHidden();

  const longTitle = "a".repeat(2100);
  await title.fill(longTitle);
  await entries.fill(ID_A);
  await generate.click();
  await expect(errors).toContainText("The playlist link is too long. Remove some videos or shorten the title.");
  await expect(page.locator("#result-content")).toBeHidden();
  await expect(title).toHaveValue(longTitle);
  await expect(entries).toHaveValue(ID_A);
});

test("manual form is keyboard operable and clear resets the draft", async ({ page }) => {
  await page.goto("/tools/playlist-builder/");

  const title = page.getByLabel("Playlist title");
  const entries = page.getByLabel("YouTube links or video IDs");
  const playlistUrl = page.getByLabel("Generated playlist link");

  await title.focus();
  await page.keyboard.type("Keyboard Mix");
  await page.keyboard.press("Tab");
  await expect(entries).toBeFocused();
  await page.keyboard.type(ID_A);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Generate playlist" })).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(playlistUrl).toHaveValue(buildExpectedUrl([ID_A], "Keyboard Mix"));
  await expect(page.locator("#playlist-result")).toBeFocused();

  await page.getByRole("button", { name: "Clear playlist" }).click();
  await expect(title).toHaveValue("");
  await expect(entries).toHaveValue("");
  await expect(page.locator("#result-content")).toBeHidden();
  await expect(page.locator("#result-guidance")).toBeVisible();
  await expect(page.locator("#playlist-errors")).toBeHidden();
  await expect(title).toBeFocused();
});
