import { test, expect } from "@playwright/test";

const INSTANCES_URL = "https://api.invidious.io/instances.json?sort_by=type,users";

function mockInstances(page) {
  return page.route(INSTANCES_URL, (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" }),
  );
}

test("default locale renders English with native-spelling header language options", async ({ page }) => {
  await mockInstances(page);
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1, name: "Tools" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  const selector = page.getByRole("group", { name: "Select language" });
  await expect(selector.getByRole("button", { name: "English" })).toBeVisible();
  await expect(selector.getByRole("button", { name: "Português" })).toBeVisible();
  await expect(selector.getByRole("button", { name: "Español" })).toBeVisible();
  await expect(selector.getByRole("button", { name: "English" })).toHaveAttribute("aria-pressed", "true");
});

test.describe("Portuguese browser locale", () => {
  test.use({ locale: "pt-BR" });

  test("auto-selects Portuguese on the home page and tool pages", async ({ page }) => {
    await mockInstances(page);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Ferramentas" })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "pt");
    await expect(page.getByRole("link", { name: "Construtor de Playlists do YouTube" })).toBeVisible();

    await page.getByRole("link", { name: "Construtor de Playlists do YouTube" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Construtor de Playlists do YouTube" })).toBeVisible();
    await expect(page.getByLabel("Título da playlist")).toBeVisible();
  });
});

test.describe("Spanish browser locale", () => {
  test.use({ locale: "es-MX" });

  test("auto-selects Spanish on the home page and tool pages", async ({ page }) => {
    await mockInstances(page);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Herramientas" })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "es");

    await page.getByRole("link", { name: "Constructor de Listas de Reproducción de YouTube" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Constructor de Listas de Reproducción de YouTube" })).toBeVisible();
    await expect(page.getByLabel("Título de la lista de reproducción")).toBeVisible();
  });
});

test.describe("unsupported browser locale", () => {
  test.use({ locale: "fr-FR" });

  test("falls back to English without showing raw translation keys", async ({ page }) => {
    await mockInstances(page);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Tools" })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    const body = await page.locator("body").innerText();
    expect(body).not.toMatch(/\[(?:home|shell|tools)\.[a-z.]+\]/);
  });
});

test("header language selector switches immediately and persists across navigation", async ({ page }) => {
  await mockInstances(page);
  await page.goto("/");
  const selector = page.getByRole("group", { name: "Select language" });

  await selector.getByRole("button", { name: "Español" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Herramientas" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page).toHaveURL(/lang=es/);
  await expect(selector.getByRole("button", { name: "Español" })).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("link", { name: "Constructor de Listas de Reproducción de YouTube" }).click();
  await expect(page).toHaveURL(/\/tools\/playlist-builder\/\?lang=es/);
  await expect(page.getByLabel("Título de la lista de reproducción")).toBeVisible();

  await selector.getByRole("button", { name: "Português" }).click();
  await expect(page.getByLabel("Título da playlist")).toBeVisible();
  await expect(page).toHaveURL(/lang=pt/);

  await selector.getByRole("button", { name: "English" }).click();
  await expect(page.getByLabel("Playlist title")).toBeVisible();
});

test("translated pages do not scroll horizontally from 360px through 1920px", async ({ page }) => {
  await mockInstances(page);
  for (const lang of ["pt", "es"]) {
    for (const path of ["/", "/tools/playlist-builder/", "/tools/base64-tool/"]) {
      await page.goto(`${path}?lang=${lang}`);
      for (const width of [360, 1920]) {
        await page.setViewportSize({ width, height: 800 });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `${path}?lang=${lang} at ${width}px`).toBeLessThanOrEqual(0);
      }
    }
  }
});
