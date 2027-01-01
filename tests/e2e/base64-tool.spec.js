import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const tools = JSON.parse(
  fs.readFileSync(path.resolve("src/_data/tools.json"), "utf8"),
);

test("home page lists the Base64 tool and its page opens", async ({ page }) => {
  await page.goto("/");
  const entry = tools.find((tool) => tool.id === "base64-tool");
  expect(entry).toBeTruthy();
  const card = page.locator(".catalog-card").filter({ hasText: entry.name });
  await expect(card).toBeVisible();
  await expect(card).toContainText(entry.description);
  await card.getByRole("link", { name: entry.name }).click();
  await expect(page).toHaveURL(/\/tools\/base64-tool\/$/);
  await expect(page.getByRole("heading", { level: 1, name: entry.name })).toBeVisible();
});

test("encodes UTF-8 text and decodes valid Base64 back to the original", async ({ page }) => {
  await page.goto("/tools/base64-tool/");
  await page.locator("#base64-input").fill("Hello, world! 🌍");

  await expect(page.locator("#base64-output")).toHaveValue("SGVsbG8sIHdvcmxkISDwn4yN");

  await page.locator("#direction-decode").check();
  await page.locator("#base64-input").fill("SGVsbG8sIHdvcmxkISDwn4yN");
  await expect(page.locator("#base64-output")).toHaveValue("Hello, world! 🌍");

  await page.locator("#direction-encode").check();
  await page.locator("#base64-input").fill("Hello, world! 🌍");
  await expect(page.locator("#base64-output")).toHaveValue("SGVsbG8sIHdvcmxkISDwn4yN");
});

test("rejects invalid Base64 with an error and no output", async ({ page }) => {
  await page.goto("/tools/base64-tool/");
  await page.locator("#direction-decode").check();
  await page.locator("#base64-input").fill("!!!not-base64!!!");
  await expect(page.locator("#base64-error")).toBeVisible();
  await expect(page.locator("#base64-output")).toHaveValue("");
});

test("copy control copies the result and announces status", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/tools/base64-tool/");
  await page.locator("#base64-input").fill("Hello, world!");
  await expect(page.locator("#base64-output")).toHaveValue("SGVsbG8sIHdvcmxkIQ==");
  await page.locator("#base64-copy").click();
  await expect(page.locator("#base64-status")).toContainText("copied", { ignoreCase: true });
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  expect(clip).toBe("SGVsbG8sIHdvcmxkIQ==");
});

test("tool is keyboard operable and has no horizontal scroll at 360px and 1920px", async ({ page }) => {
  await page.goto("/tools/base64-tool/");
  await page.locator("#base64-input").fill("x".repeat(500));
  await expect(page.locator("#base64-output")).not.toHaveValue("");

  for (const width of [360, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  }

  await page.locator("#base64-clear").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#base64-input")).toHaveValue("");
  await expect(page.locator("#base64-output")).toHaveValue("");
});

function contrastRatio(hexA, hexB) {
  const luminance = (hex) => {
    const channels = hex.replace("#", "").match(/../g).map((h) => {
      const c = parseInt(h, 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  };
  const a = luminance(hexA);
  const b = luminance(hexB);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

test("matrix green accent is scoped to the Base64 tool with AA contrast", async ({ page }) => {
  const readAccent = async () =>
    page.evaluate(() => {
      const root = getComputedStyle(document.documentElement);
      return {
        accent: root.getPropertyValue("--color-accent").trim(),
        accentText: root.getPropertyValue("--color-accent-text").trim(),
      };
    });

  await page.goto("/tools/base64-tool/");
  const light = await readAccent();
  expect(light.accent).toBe("#008000");
  expect(light.accentText).toBe("#ffffff");
  expect(contrastRatio(light.accent, light.accentText)).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatio(light.accent, "#ffffff")).toBeGreaterThanOrEqual(4.5);

  await page.goto("/tools/playlist-builder/");
  expect((await readAccent()).accent).toBe("#cc0000");

  await page.goto("/");
  expect((await readAccent()).accent).toBe("#000000");

  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/tools/base64-tool/");
  const dark = await readAccent();
  expect(dark.accent).toBe("#3fb950");
  expect(dark.accentText).toBe("#0d1117");
  expect(contrastRatio(dark.accent, dark.accentText)).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatio(dark.accent, "#0d1117")).toBeGreaterThanOrEqual(4.5);
});
