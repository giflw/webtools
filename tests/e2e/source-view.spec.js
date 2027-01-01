import { test, expect } from "@playwright/test";

const HTML_FIXTURE = `<!doctype html>
<html>
<head>
  <link rel="stylesheet" href="/css/site.css">
  <script src="/js/app.js"></script>
</head>
<body><p>hello</p></body>
</html>`;

test("home page lists the source view tool and its page opens", async ({ page }) => {
  await page.goto("/");
  const card = page.locator(".catalog-card").filter({ hasText: "Source View" });
  await expect(card).toBeVisible();
  await card.getByRole("link", { name: "Source View" }).click();
  await expect(page).toHaveURL(/\/tools\/source-view\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Source View" })).toBeVisible();
});

test("source view displays the raw HTML and lists external CSS/JS resources", async ({ page }) => {
  await page.route("**/page.html", (route) =>
    route.fulfill({ contentType: "text/html; charset=utf-8", body: HTML_FIXTURE }),
  );
  await page.goto("/tools/source-view/");
  await page.locator("#source-target-url").fill("https://example.com/page.html");
  await page.locator("#source-request").click();

  await expect(page.locator("#source-result")).toBeVisible();
  await expect(page.locator("#source-html")).toContainText("<!doctype html>");
  await expect(page.locator("#source-html")).toContainText("hello");
  await expect(page.locator("#source-css-resources")).toContainText(
    "https://example.com/css/site.css",
  );
  await expect(page.locator("#source-js-resources")).toContainText(
    "https://example.com/js/app.js",
  );
  await expect(page.locator("#source-status")).toContainText("Source loaded.");
});

test("source view shows a validation message for an empty target URL", async ({ page }) => {
  await page.goto("/tools/source-view/");
  await page.locator("#source-request").click();
  await expect(page.locator("#source-target-url-error")).toBeVisible();
  await expect(page.locator("#source-target-url-error")).toContainText("valid http(s) URL");
  await expect(page.locator("#source-result")).toBeHidden();
});

test("source view rejects unsupported scheme URLs", async ({ page }) => {
  await page.goto("/tools/source-view/");
  await page.locator("#source-target-url").fill("data:text/html,<p>hi</p>");
  await page.locator("#source-request").click();
  await expect(page.locator("#source-target-url-error")).toBeVisible();
  await expect(page.locator("#source-target-url-error")).toContainText("valid http(s) URL");
});

test("source view shows an error for an unreachable target", async ({ page }) => {
  await page.route("**/unreachable.html", (route) => route.abort());
  await page.goto("/tools/source-view/");
  await page.locator("#source-target-url").fill("https://example.com/unreachable.html");
  await page.locator("#source-request").click();
  await expect(page.locator("#source-status")).toContainText("Network request failed");
  await expect(page.locator("#source-result")).toBeHidden();
});

test("source view shows an error for a non-HTML response", async ({ page }) => {
  await page.route("**/data.json", (route) =>
    route.fulfill({ contentType: "application/json", body: "{}" }),
  );
  await page.goto("/tools/source-view/");
  await page.locator("#source-target-url").fill("https://example.com/data.json");
  await page.locator("#source-request").click();
  await expect(page.locator("#source-status")).toContainText("Response was not HTML");
  await expect(page.locator("#source-result")).toBeHidden();
});

test("source view page is keyboard operable and never scrolls horizontally", async ({ page }) => {
  await page.goto("/tools/source-view/");
  for (let i = 0; i < 4; i += 1) {
    await page.keyboard.press("Tab");
  }
  await expect(page.locator("#source-target-url")).toBeFocused();

  const longLine = "x".repeat(500);
  const fixture = `<!doctype html><html><body><p>${longLine}</p></body></html>`;
  await page.route("**/long.html", (route) =>
    route.fulfill({ contentType: "text/html; charset=utf-8", body: fixture }),
  );
  await page.locator("#source-target-url").fill("https://example.com/long.html");
  await page.locator("#source-request").click();
  await expect(page.locator("#source-result")).toBeVisible();

  for (const width of [360, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  }
});
