import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const tools = JSON.parse(
  fs.readFileSync(path.resolve("src/_data/tools.json"), "utf8"),
);

test("home page lists every catalog tool with name, description, and dedicated page link", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.ok()).toBeTruthy();

  await expect(page.getByRole("banner")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
  await expect(page.getByRole("main")).toBeVisible();
  await expect(page.getByRole("contentinfo")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "Tools" })).toBeVisible();
  await expect(page.locator(".site-header")).toContainText("Webtools");
  await expect(page.locator(".catalog-card")).toHaveCount(tools.length);
  await expect(page.getByRole("link", { name: "Source View" })).toHaveCount(0);

  for (const tool of tools) {
    const card = page.locator(".catalog-card").filter({ hasText: tool.name });
    await expect(card).toBeVisible();
    await expect(card).toContainText(tool.description);
    const link = card.getByRole("link", { name: tool.name });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", tool.url);
  }
});

test("catalog navigation opens the dedicated tool page with the shared theme and landmarks", async ({ page }) => {
  await page.goto("/");
  const htmlStyles = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    return {
      accent: root.getPropertyValue("--color-accent").trim(),
      background: getComputedStyle(document.body).backgroundColor,
      font: getComputedStyle(document.body).fontFamily,
    };
  });

  await page.getByRole("link", { name: "YouTube Playlist Builder" }).click();

  await expect(page).toHaveURL(/\/tools\/playlist-builder\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "YouTube Playlist Builder" })).toBeVisible();
  await expect(page.getByRole("banner")).toContainText("Webtools");
  await expect(page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Catalog" })).toHaveAttribute(
    "href",
    "/",
  );

  const toolStyles = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    return {
      accent: root.getPropertyValue("--color-accent").trim(),
      background: getComputedStyle(document.body).backgroundColor,
      font: getComputedStyle(document.body).fontFamily,
    };
  });
  expect(toolStyles.font).toEqual(htmlStyles.font);
  expect(toolStyles.accent).not.toEqual(htmlStyles.accent);
  expect(toolStyles.background).not.toEqual(htmlStyles.background);

  await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Catalog" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Tools" })).toBeVisible();
});

test("keyboard users can reach the skip link, primary navigation, and catalog tool link", async ({ page }) => {
  await page.goto("/");

  await page.keyboard.press("Tab");
  const skipLink = page.locator(".skip-link");
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toHaveAttribute("href", "#main-content");

  await page.keyboard.press("Tab");
  await expect(page.locator(".site-brand")).toBeFocused();

  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Catalog" }),
  ).toBeFocused();

  for (const label of ["English", "Português", "Español"]) {
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: label })).toBeFocused();
  }

  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "YouTube Playlist Builder" })).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/tools\/playlist-builder\/$/);
});

test("home and tool pages do not scroll horizontally from 360px through 1920px", async ({ page }) => {
  await page.goto("/");
  for (const width of [360, 768, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  }

  await page.goto("/tools/playlist-builder/");
  for (const width of [360, 768, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  }
});

test("home page uses a black-and-white palette while tool pages keep the standard light theme", async ({ page }) => {
  await page.goto("/");
  const homeColors = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    return [
      "--color-background",
      "--color-surface",
      "--color-text",
      "--color-muted",
      "--color-border",
      "--color-accent",
      "--color-accent-text",
    ].map((name) => root.getPropertyValue(name).trim());
  });

  for (const color of homeColors) {
    const match = color.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
    expect(match, `expected a grayscale hex color, got ${color}`).not.toBeNull();
    expect(match[1].toLowerCase()).toBe(match[2].toLowerCase());
    expect(match[2].toLowerCase()).toBe(match[3].toLowerCase());
  }

  await page.goto("/tools/playlist-builder/");
  const toolColors = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    return {
      accent: root.getPropertyValue("--color-accent").trim(),
      background: root.getPropertyValue("--color-background").trim(),
    };
  });
  expect(toolColors.accent).toBe("#cc0000");
  expect(toolColors.background).toBe("#f5f7fa");
});

test("theme follows the system dark mode", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/tools/playlist-builder/");

  const theme = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    return {
      background: getComputedStyle(document.body).backgroundColor,
      accent: root.getPropertyValue("--color-accent").trim(),
      text: root.getPropertyValue("--color-text").trim(),
    };
  });

  expect(theme.background).toBe("rgb(13, 17, 23)");
  expect(theme.accent).toBe("#cc0000");
  expect(theme.text).toBe("#e6edf3");
});

test("home page monochrome palette follows the system dark mode in grayscale", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");

  const theme = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    return {
      background: root.getPropertyValue("--color-background").trim(),
      accent: root.getPropertyValue("--color-accent").trim(),
      text: root.getPropertyValue("--color-text").trim(),
      surface: root.getPropertyValue("--color-surface").trim(),
    };
  });

  expect(theme.background).toBe("#000000");
  expect(theme.accent).toBe("#ffffff");
  expect(theme.text).toBe("#ffffff");
  expect(theme.surface).toBe("#1a1a1a");
});

test("removed Source View tool is neither listed nor published", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Source View" })).toHaveCount(0);

  const response = await page.goto("/tools/source-view/");
  expect(response?.ok()).not.toBeTruthy();
});
