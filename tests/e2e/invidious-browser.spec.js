import { test, expect } from "@playwright/test";

const INSTANCES_URL = "https://api.invidious.io/instances.json?sort_by=type,users";
const ALPHA_URI = "https://alpha.invidious.test";
const BETA_URI = "https://beta.invidious.test";

const VIDEO_A = "dQw4w9WgXcQ";
const VIDEO_B = "9bZkp7q19f0";
const VIDEO_C = "M7lc1UVf-VE";

const instancesPayload = [
  [
    "alpha.invidious.test",
    {
      uri: ALPHA_URI,
      type: "https",
      api: true,
      cors: true,
      monitor: { down: false },
    },
  ],
  [
    "beta.invidious.test",
    {
      uri: BETA_URI,
      type: "https",
      api: true,
      cors: true,
      monitor: { down: false },
    },
  ],
  [
    "down.invidious.test",
    {
      uri: "https://down.invidious.test",
      type: "https",
      api: false,
      cors: false,
      monitor: { down: true },
    },
  ],
  [
    "insecure.invidious.test",
    {
      uri: "http://insecure.invidious.test",
      type: "http",
      api: true,
      cors: true,
      monitor: { down: false },
    },
  ],
];

const jsonResponse = (body, status = 200) => ({
  status,
  contentType: "application/json",
  body: JSON.stringify(body),
});

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function mockInstances(page, { failFirst = false, emptyFirst = false, delayMs = 0 } = {}) {
  let calls = 0;
  await page.route(INSTANCES_URL, async (route) => {
    calls += 1;
    if (delayMs) await wait(delayMs);
    if (failFirst && calls === 1) {
      await route.fulfill(jsonResponse({ error: "unavailable" }, 500));
      return;
    }
    if (emptyFirst && calls === 1) {
      await route.fulfill(jsonResponse([]));
      return;
    }
    await route.fulfill(jsonResponse(instancesPayload));
  });
  return { getCalls: () => calls };
}

async function mockAlpha(
  page,
  {
    searchDelayMs = 0,
    boomFirst = false,
    trendingDelayMs = 0,
    trendingEmpty = false,
    trendingFailFirst = false,
    holdSearch = false,
    holdEmbed = false,
  } = {},
) {
  let searchCalls = 0;
  let boomCalls = 0;
  let trendingCalls = 0;
  let embedCalls = 0;

  let releaseSearch = () => {};
  const searchGate = holdSearch
    ? new Promise((resolve) => {
        releaseSearch = resolve;
      })
    : null;

  let releaseEmbed = () => {};
  const embedGate = holdEmbed
    ? new Promise((resolve) => {
        releaseEmbed = resolve;
      })
    : null;

  const fulfill = async (route, response) => {
    try {
      await route.fulfill(response);
    } catch {
      // The request may have been intentionally aborted (timeout or host switch).
    }
  };

  await page.route(`${ALPHA_URI}/**`, async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/api/v1/search") {
      searchCalls += 1;
      if (searchGate) await searchGate;
      if (searchDelayMs) await wait(searchDelayMs);
      const query = url.searchParams.get("q") ?? "";
      if (query === "empty") {
        await fulfill(route, jsonResponse([]));
        return;
      }
      if (query === "boom") {
        boomCalls += 1;
        if (boomFirst && boomCalls === 1) {
          await fulfill(route, jsonResponse({ error: "boom" }, 500));
          return;
        }
        await fulfill(
          route,
          jsonResponse([
            {
              type: "video",
              videoId: VIDEO_A,
              title: "Recovered Video",
              author: "Recovered Author",
            },
          ]),
        );
        return;
      }
      await fulfill(
        route,
        jsonResponse([
          {
            type: "video",
            videoId: VIDEO_A,
            title: "Alpha Lofi One",
            author: "Alpha Author",
            videoThumbnails: [{ url: `${ALPHA_URI}/thumb.jpg`, width: 320, height: 180 }],
          },
          { type: "channel", author: "Ignored Channel" },
          { type: "video", videoId: "bad", title: "Ignored Bad" },
        ]),
      );
      return;
    }
    if (url.pathname === "/api/v1/trending") {
      trendingCalls += 1;
      if (trendingDelayMs) await wait(trendingDelayMs);
      if (trendingFailFirst && trendingCalls === 1) {
        await fulfill(route, jsonResponse({ error: "trending boom" }, 500));
        return;
      }
      if (trendingEmpty) {
        await fulfill(route, jsonResponse([]));
        return;
      }
      await fulfill(
        route,
        jsonResponse([
          {
            type: "video",
            videoId: VIDEO_C,
            title: "Alpha Trending Video",
            author: "Trending Author",
          },
        ]),
      );
      return;
    }
    if (url.pathname.startsWith("/embed/")) {
      embedCalls += 1;
      if (embedGate) await embedGate;
      await fulfill(route, {
        status: 200,
        contentType: "text/html",
        body: "<!doctype html><html><body>mock alpha player</body></html>",
      });
      return;
    }
    if (url.pathname === "/thumb.jpg") {
      await fulfill(route, {
        status: 200,
        contentType: "image/svg+xml",
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"></svg>',
      });
      return;
    }
    await fulfill(route, { status: 404, body: "not found" });
  });
  return {
    getSearchCalls: () => searchCalls,
    getBoomCalls: () => boomCalls,
    getTrendingCalls: () => trendingCalls,
    getEmbedCalls: () => embedCalls,
    releaseSearch: () => releaseSearch(),
    releaseEmbed: () => releaseEmbed(),
  };
}

async function mockBeta(page) {
  await page.route(`${BETA_URI}/**`, async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/api/v1/search") {
      await route.fulfill(
        jsonResponse([
          {
            type: "video",
            videoId: VIDEO_A,
            title: "Beta Result Video",
            author: "Beta Author",
          },
        ]),
      );
      return;
    }
    if (url.pathname.startsWith("/embed/")) {
      await route.fulfill({
        status: 200,
        contentType: "text/html",
        body: "<!doctype html><html><body>mock beta player</body></html>",
      });
      return;
    }
    await route.fulfill({ status: 404, body: "not found" });
  });
}

test("embedded mode loads official instances, searches, plays, adds videos, switches host, and preserves state", async ({
  page,
}) => {
  const instances = await mockInstances(page, { delayMs: 100 });
  await mockAlpha(page, { searchDelayMs: 100 });
  await mockBeta(page);

  await page.goto("/tools/playlist-builder/");

  const title = page.getByLabel("Playlist title");
  const entries = page.getByLabel("YouTube links or video IDs");
  const playlistUrl = page.getByLabel("Generated playlist link");

  await title.fill("My Mix");
  await entries.fill(`https://www.youtube.com/watch?v=${VIDEO_B}`);
  const initialUrl = `https://www.youtube.com/watch_videos?video_ids=${VIDEO_B}&title=My%20Mix`;
  await expect(playlistUrl).toHaveValue(initialUrl);
  await expect(page.locator("#playlist-count")).toHaveText("Playlist size: 1 video");

  await expect(page.locator("#embedded-panel")).toBeVisible();
  await expect(page.locator("#embedded-panel")).toBeVisible();

  const host = page.getByLabel("Invidious instance");
  await expect(host).toBeEnabled();
  await expect(host.locator("option")).toHaveCount(3);
  await expect(host).toHaveValue(ALPHA_URI);
  const optionTexts = (await host.locator("option").allTextContents()).join("\n");
  expect(optionTexts).not.toContain("insecure.invidious.test");
  const downOption = await host
    .locator("option")
    .evaluateAll((options) => options.find((option) => option.textContent.includes("down.invidious.test"))?.textContent ?? "");
  expect(downOption).toMatch(/unavailable/i);

  const searchInput = page.getByLabel("Search videos");
  const searchButton = page.getByRole("button", { name: "Search", exact: true });
  const results = page.getByRole("list", { name: "Video results" });
  const resultsStatus = page.locator("#results-status");
  const iframe = page.getByTitle("Embedded Invidious player");
  const playerStatus = page.locator("#player-status");
  const currentLabel = page.locator("#current-video-label");
  const addButton = page.getByRole("button", { name: "Add current video to playlist" });
  const embeddedStatus = page.locator("#embedded-status");

  await searchInput.fill("lofi");
  await searchButton.click();
  await expect(resultsStatus).toHaveText("Searching…");

  const alphaResult = results.getByRole("button", { name: /Alpha Lofi One/ });
  await expect(alphaResult).toBeVisible();
  await expect(results.getByRole("button")).toHaveCount(2);
  await expect(results).not.toContainText("Ignored Channel");
  await expect(results).not.toContainText("Ignored Bad");

  await alphaResult.click();
  await expect(iframe).toBeVisible();
  await expect(iframe).toHaveAttribute("src", `${ALPHA_URI}/embed/${VIDEO_A}`);
  await expect(playerStatus).toHaveText(
    "The player frame finished loading. If the video does not play, try another Invidious instance or open the video on YouTube.",
  );
  await expect(currentLabel).toContainText("Alpha Lofi One");
  await expect(page.getByText(/Some public Invidious instances block embedding or playback/)).toBeVisible();

  const openCurrent = page.getByRole("link", { name: "Open current video on YouTube" });
  await expect(openCurrent).toBeVisible();
  await expect(openCurrent).toHaveAttribute("href", `https://www.youtube.com/watch?v=${VIDEO_A}`);
  await expect(openCurrent).toHaveAttribute("target", "_blank");
  expect(await openCurrent.getAttribute("rel")).toContain("noopener");
  expect(await openCurrent.getAttribute("rel")).toContain("noreferrer");

  await addButton.click();
  await expect(page.locator("#playlist-notification")).toHaveText('"Alpha Lofi One" added to playlist.');
  await expect(entries).toHaveValue(
    `https://www.youtube.com/watch?v=${VIDEO_B}\nhttps://www.youtube.com/watch?v=${VIDEO_A}`,
  );
  const afterFirstAdd = `https://www.youtube.com/watch_videos?video_ids=${VIDEO_B},${VIDEO_A}&title=My%20Mix`;
  await expect(playlistUrl).toHaveValue(afterFirstAdd);
  await expect(page.locator("#playlist-count")).toHaveText("Playlist size: 2 videos");

  await addButton.click();
  await expect(page.locator("#playlist-notification")).toHaveText("That video is already in the playlist.");
  const entriesAfterDuplicate = await entries.inputValue();
  expect(entriesAfterDuplicate.match(new RegExp(VIDEO_A, "g"))).toHaveLength(1);
  await expect(playlistUrl).toHaveValue(afterFirstAdd);
  await expect(page.locator("#playlist-count")).toHaveText("Playlist size: 2 videos");

  await page.getByRole("button", { name: "Browse trending" }).click();
  const trendingResult = results.getByRole("button", { name: /Alpha Trending Video/ });
  await expect(trendingResult).toBeVisible();
  await trendingResult.click();
  await expect(iframe).toHaveAttribute("src", `${ALPHA_URI}/embed/${VIDEO_C}`);
  await expect(currentLabel).toContainText("Alpha Trending Video");
  await addButton.click();
  await expect(page.locator("#playlist-notification")).toHaveText(
    '"Alpha Trending Video" added to playlist.',
  );
  const finalUrl = `https://www.youtube.com/watch_videos?video_ids=${VIDEO_B},${VIDEO_A},${VIDEO_C}&title=My%20Mix`;
  await expect(playlistUrl).toHaveValue(finalUrl);
  await expect(page.locator("#playlist-count")).toHaveText("Playlist size: 3 videos");

  await host.selectOption(BETA_URI);
  await expect(embeddedStatus).toHaveText("Switched Invidious instance. Search or browse to pick a video.");
  await expect(title).toHaveValue("My Mix");
  await expect(entries).toHaveValue(new RegExp(VIDEO_B));
  await expect(playlistUrl).toHaveValue(finalUrl);
  await expect(results.getByRole("button")).toHaveCount(0);
  await expect(currentLabel).toHaveText("No video selected");
  await expect(iframe).toBeHidden();
  expect(await iframe.getAttribute("src")).toBeNull();
  await expect(openCurrent).toBeHidden();
  await expect(searchInput).toHaveValue("lofi");
  await expect(resultsStatus).toHaveText("Search for videos or browse trending using the selected Invidious instance.");

  await searchButton.click();
  const betaResult = results.getByRole("button", { name: /Beta Result Video/ });
  await expect(betaResult).toBeVisible();
  await betaResult.click();
  await expect(iframe).toHaveAttribute("src", `${BETA_URI}/embed/${VIDEO_A}`);
  await expect(currentLabel).toContainText("Beta Result Video");
  await expect(openCurrent).toHaveAttribute("href", `https://www.youtube.com/watch?v=${VIDEO_A}`);

  await expect(page.locator("#embedded-panel")).toBeVisible();
  await expect(host).toHaveValue(BETA_URI);
  await expect(searchInput).toHaveValue("lofi");
  await expect(results.getByRole("button", { name: /Beta Result Video/ })).toBeVisible();
  await expect(currentLabel).toContainText("Beta Result Video");
  await expect(iframe).toBeVisible();
  await expect(iframe).toHaveAttribute("src", `${BETA_URI}/embed/${VIDEO_A}`);
  await expect(playlistUrl).toHaveValue(finalUrl);
  expect(instances.getCalls()).toBe(1);

  for (const width of [360, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  }
});

test("embedded mode handles empty query, empty results, errors with retry, and no current video", async ({ page }) => {
  await mockInstances(page);
  const alpha = await mockAlpha(page, { boomFirst: true });
  await mockBeta(page);

  await page.goto("/tools/playlist-builder/");

  const entries = page.getByLabel("YouTube links or video IDs");

  const host = page.getByLabel("Invidious instance");
  await expect(host).toBeEnabled();

  const addButton = page.getByRole("button", { name: "Add current video to playlist" });
  await addButton.click();
  await expect(page.locator("#playlist-notification")).toHaveText("Select a video first.");
  await expect(entries).toHaveValue("");
  await expect(page.getByLabel("Generated playlist link")).toBeHidden();

  const searchInput = page.getByLabel("Search videos");
  const searchButton = page.getByRole("button", { name: "Search", exact: true });
  const resultsStatus = page.locator("#results-status");
  const results = page.getByRole("list", { name: "Video results" });
  const iframe = page.getByTitle("Embedded Invidious player");

  await searchButton.click();
  await expect(resultsStatus).toHaveText("Enter at least one search term, one per line.");
  expect(alpha.getSearchCalls()).toBe(0);

  await searchInput.fill("empty");
  await searchButton.click();
  await expect(resultsStatus).toHaveText("No videos found.");
  await expect(results.getByRole("button")).toHaveCount(0);

  await searchInput.fill("boom");
  await searchButton.click();
  await expect(resultsStatus).toHaveText("Could not load videos from this Invidious instance.");
  const retryButton = page.getByRole("button", { name: "Retry" });
  await expect(retryButton).toBeVisible();
  await expect(iframe).toBeHidden();

  await retryButton.click();
  await expect(results.getByRole("button", { name: /Recovered Video/ })).toBeVisible();
  await expect(retryButton).toBeHidden();
  expect(alpha.getBoomCalls()).toBeGreaterThanOrEqual(2);
});

test("instance list failure shows retry and keeps the manual playlist form usable", async ({ page }) => {
  const instances = await mockInstances(page, { failFirst: true, delayMs: 50 });

  await page.goto("/tools/playlist-builder/");

  const title = page.getByLabel("Playlist title");
  const entries = page.getByLabel("YouTube links or video IDs");
  const playlistUrl = page.getByLabel("Generated playlist link");

  await title.fill("Still Works");
  await entries.fill(VIDEO_A);
  await expect(playlistUrl).toHaveValue(
    `https://www.youtube.com/watch_videos?video_ids=${VIDEO_A}&title=Still%20Works`,
  );


  const instancesError = page.locator("#instances-error");
  await expect(instancesError).toBeVisible();
  await expect(instancesError).toContainText("Could not load the public Invidious instances list.");
  const retryButton = page.getByRole("button", { name: "Retry loading instances" });
  await expect(retryButton).toBeVisible();

  const host = page.getByLabel("Invidious instance");
  await expect(host).toBeDisabled();
  await expect(page.getByRole("button", { name: "Search", exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Browse trending" })).toBeDisabled();

  await entries.fill(`${VIDEO_A}\n${VIDEO_B}`);
  await expect(playlistUrl).toHaveValue(
    `https://www.youtube.com/watch_videos?video_ids=${VIDEO_A},${VIDEO_B}&title=Still%20Works`,
  );

  await retryButton.click();
  await expect(host).toBeEnabled();
  await expect(host).toHaveValue(ALPHA_URI);
  await expect(instancesError).toBeHidden();
  await expect(page.getByRole("button", { name: "Search", exact: true })).toBeEnabled();
  expect(instances.getCalls()).toBe(2);
});

test("hanging Invidious search times out within five seconds with retry and keeps the manual form usable", async ({
  page,
}) => {
  await page.clock.install();
  await mockInstances(page);
  const alpha = await mockAlpha(page, { holdSearch: true });

  await page.goto("/tools/playlist-builder/");

  const host = page.getByLabel("Invidious instance");
  await expect(host).toBeEnabled();

  const searchInput = page.getByLabel("Search videos");
  const searchButton = page.getByRole("button", { name: "Search", exact: true });
  const resultsStatus = page.locator("#results-status");
  await searchInput.fill("slow query");
  await searchButton.click();
  await expect(resultsStatus).toHaveText("Searching…");

  await page.clock.fastForward(5000);
  await expect(resultsStatus).toHaveText("Could not load videos from this Invidious instance.");
  await expect(page.getByRole("button", { name: "Retry" })).toBeVisible();
  await expect(host).toBeEnabled();
  await expect(searchButton).toBeEnabled();

  const title = page.getByLabel("Playlist title");
  const entries = page.getByLabel("YouTube links or video IDs");
  await title.fill("Fallback Works");
  await entries.fill(VIDEO_A);
  await expect(page.getByLabel("Generated playlist link")).toHaveValue(
    `https://www.youtube.com/watch_videos?video_ids=${VIDEO_A}&title=Fallback%20Works`,
  );

  alpha.releaseSearch();
});

test("embedded trending shows loading and error retry states", async ({ page }) => {
  await mockInstances(page);
  const alpha = await mockAlpha(page, {
    trendingDelayMs: 150,
    trendingFailFirst: true,
  });

  await page.goto("/tools/playlist-builder/");
  await expect(page.getByLabel("Invidious instance")).toBeEnabled();

  const results = page.getByRole("list", { name: "Video results" });
  const resultsStatus = page.locator("#results-status");
  const trendingButton = page.getByRole("button", { name: "Browse trending" });

  await trendingButton.click();
  await expect(resultsStatus).toHaveText("Loading trending videos…");
  await expect(trendingButton).toBeDisabled();
  await expect(page.getByRole("button", { name: "Search", exact: true })).toBeDisabled();

  await expect(resultsStatus).toHaveText("Could not load videos from this Invidious instance.");
  const retryButton = page.getByRole("button", { name: "Retry trending" });
  await expect(retryButton).toBeVisible();
  await expect(trendingButton).toBeEnabled();

  await retryButton.click();
  await expect(results.getByRole("button", { name: /Alpha Trending Video/ })).toBeVisible();
  await expect(retryButton).toBeHidden();
  await expect(resultsStatus).toHaveText("Loaded 1 video.");
  expect(alpha.getTrendingCalls()).toBe(2);
});

test("embedded trending shows an empty state when the instance returns no videos", async ({ page }) => {
  await mockInstances(page);
  await mockAlpha(page, { trendingDelayMs: 100, trendingEmpty: true });

  await page.goto("/tools/playlist-builder/");
  await expect(page.getByLabel("Invidious instance")).toBeEnabled();

  const results = page.getByRole("list", { name: "Video results" });
  const resultsStatus = page.locator("#results-status");
  const trendingButton = page.getByRole("button", { name: "Browse trending" });

  await trendingButton.click();
  await expect(resultsStatus).toHaveText("Loading trending videos…");
  await expect(resultsStatus).toHaveText("No videos found.");
  await expect(results.getByRole("button")).toHaveCount(0);
  await expect(page.locator("#retry-results")).toBeHidden();
  await expect(trendingButton).toBeEnabled();
});

test("empty official instances list shows no fabricated hosts and retry recovers", async ({ page }) => {
  const instances = await mockInstances(page, { emptyFirst: true });

  await page.goto("/tools/playlist-builder/");

  const host = page.getByLabel("Invidious instance");
  const instancesError = page.locator("#instances-error");
  await expect(instancesError).toBeVisible();
  await expect(instancesError).toContainText("Could not load the public Invidious instances list.");
  await expect(host).toBeDisabled();
  await expect(host.locator("option")).toHaveCount(1);
  await expect(host.locator("option")).toHaveText("No instances available");

  await page.getByRole("button", { name: "Retry loading instances" }).click();
  await expect(host).toBeEnabled();
  await expect(host).toHaveValue(ALPHA_URI);
  await expect(host.locator("option")).toHaveCount(3);
  await expect(instancesError).toBeHidden();
  expect(instances.getCalls()).toBe(2);
});

test("switching hosts cancels an in-flight search and ignores the stale response", async ({ page }) => {
  await mockInstances(page);
  const alpha = await mockAlpha(page, { searchDelayMs: 500 });
  await mockBeta(page);
  const failedRequests = [];
  page.on("requestfailed", (request) => failedRequests.push(request.url()));

  await page.goto("/tools/playlist-builder/");

  const host = page.getByLabel("Invidious instance");
  await expect(host).toBeEnabled();
  const searchInput = page.getByLabel("Search videos");
  const searchButton = page.getByRole("button", { name: "Search", exact: true });
  const resultsStatus = page.locator("#results-status");
  const results = page.getByRole("list", { name: "Video results" });

  await searchInput.fill("lofi");
  await searchButton.click();
  await expect(resultsStatus).toHaveText("Searching…");

  await host.selectOption(BETA_URI);
  await expect(page.locator("#embedded-status")).toHaveText(
    "Switched Invidious instance. Search or browse to pick a video.",
  );
  await page.waitForTimeout(650);
  await expect(resultsStatus).toHaveText(
    "Search for videos or browse trending using the selected Invidious instance.",
  );
  await expect(results.getByRole("button")).toHaveCount(0);
  await expect(page.locator("#current-video-label")).toHaveText("No video selected");
  await expect(host).toHaveValue(BETA_URI);
  await expect(searchButton).toBeEnabled();
  expect(alpha.getSearchCalls()).toBe(1);
});

test("embedded player timeout shows fallback guidance and the YouTube link", async ({ page }) => {
  await page.clock.install();
  await mockInstances(page);
  const alpha = await mockAlpha(page, { holdEmbed: true });

  await page.goto("/tools/playlist-builder/");
  await expect(page.getByLabel("Invidious instance")).toBeEnabled();

  await page.getByLabel("Search videos").fill("lofi");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  const result = page.getByRole("button", { name: /Alpha Lofi One/ });
  await expect(result).toBeVisible();
  await result.click();

  const iframe = page.getByTitle("Embedded Invidious player");
  const playerStatus = page.locator("#player-status");
  const openCurrent = page.getByRole("link", { name: "Open current video on YouTube" });
  await expect(iframe).toHaveAttribute("src", `${ALPHA_URI}/embed/${VIDEO_A}`);
  await expect(playerStatus).toHaveText("Loading video in the embedded player…");

  await page.clock.fastForward(5000);
  await expect(playerStatus).toHaveText(
    "The embedded player may not have loaded. Try another Invidious instance or open the video on YouTube.",
  );
  await expect(openCurrent).toBeVisible();
  await expect(openCurrent).toHaveAttribute("href", `https://www.youtube.com/watch?v=${VIDEO_A}`);

  alpha.releaseEmbed();
});

test("embedded player errors show fallback guidance without breaking the manual form", async ({
  page,
}) => {
  await mockInstances(page);
  await mockAlpha(page);

  await page.goto("/tools/playlist-builder/");
  await expect(page.getByLabel("Invidious instance")).toBeEnabled();

  await page.getByLabel("Search videos").fill("lofi");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  const result = page.getByRole("button", { name: /Alpha Lofi One/ });
  await expect(result).toBeVisible();
  await result.click();

  const iframe = page.getByTitle("Embedded Invidious player");
  const playerStatus = page.locator("#player-status");
  const openCurrent = page.getByRole("link", { name: "Open current video on YouTube" });
  await expect(iframe).toHaveAttribute("src", `${ALPHA_URI}/embed/${VIDEO_A}`);
  await expect(playerStatus).toHaveText(
    "The player frame finished loading. If the video does not play, try another Invidious instance or open the video on YouTube.",
  );

  await iframe.dispatchEvent("error");
  await expect(playerStatus).toHaveText(
    "The embedded player may not have loaded. Try another Invidious instance or open the video on YouTube.",
  );
  await expect(openCurrent).toBeVisible();
  await expect(openCurrent).toHaveAttribute("target", "_blank");

  await page.getByLabel("Playlist title").fill("Still Works");
  await page.getByLabel("YouTube links or video IDs").fill(VIDEO_B);
  await expect(page.getByLabel("Generated playlist link")).toHaveValue(
    `https://www.youtube.com/watch_videos?video_ids=${VIDEO_B}&title=Still%20Works`,
  );
});

test("result list add button adds a video to the playlist and notifies", async ({ page }) => {
  await mockInstances(page);
  await mockAlpha(page);

  await page.goto("/tools/playlist-builder/");
  await expect(page.getByLabel("Invidious instance")).toBeEnabled();

  const searchInput = page.getByLabel("Search videos");
  const searchButton = page.getByRole("button", { name: "Search", exact: true });
  const results = page.getByRole("list", { name: "Video results" });
  await searchInput.fill("lofi");
  await searchButton.click();

  const addButton = results.getByRole("button", { name: `Add ${VIDEO_A} to playlist` });
  await expect(addButton).toBeVisible();
  await addButton.click();

  await expect(page.locator("#playlist-notification")).toHaveText(
    '"Alpha Lofi One" added to playlist.',
  );
  await expect(page.getByLabel("YouTube links or video IDs")).toHaveValue(
    `https://www.youtube.com/watch?v=${VIDEO_A}`,
  );
  await expect(page.locator("#playlist-count")).toHaveText("Playlist size: 1 video");
});

test("multiple search terms create tabs named by each term", async ({ page }) => {
  await mockInstances(page);
  await mockAlpha(page);

  await page.goto("/tools/playlist-builder/");
  await expect(page.getByLabel("Invidious instance")).toBeEnabled();

  const searchInput = page.getByLabel("Search videos");
  const searchButton = page.getByRole("button", { name: "Search", exact: true });
  const results = page.getByRole("list", { name: "Video results" });

  await searchInput.fill("lofi\nboom");
  await searchButton.click();

  const tabLofi = page.getByRole("tab", { name: "lofi" });
  const tabBoom = page.getByRole("tab", { name: "boom" });
  await expect(tabLofi).toBeVisible();
  await expect(tabBoom).toBeVisible();

  await expect(results.getByRole("button", { name: /Alpha Lofi One/ })).toBeVisible();
  await tabBoom.click();
  await expect(results.getByRole("button", { name: /Recovered Video/ })).toBeVisible();
});

test("Invidious loads automatically on page open with no browse toggle", async ({ page }) => {
  const instances = await mockInstances(page);
  await mockAlpha(page);

  await page.goto("/tools/playlist-builder/");

  await expect(page.getByRole("button", { name: "Browse YouTube (Invidious)" })).toHaveCount(0);
  await expect(page.locator("#embedded-toggle")).toHaveCount(0);
  await expect(page.locator("#embedded-panel")).toBeVisible();
  await expect(page.locator("#instances-status")).toContainText("Loaded 3 public instances");
  await expect(page.getByLabel("Invidious instance")).toHaveValue(ALPHA_URI);
  expect(instances.getCalls()).toBe(1);
});

test("unrecognized lines are searched as individual Invidious terms with manual result addition", async ({ page }) => {
  const instances = await mockInstances(page);
  await mockAlpha(page);
  await mockBeta(page);

  await page.goto("/tools/playlist-builder/");

  const title = page.getByLabel("Playlist title");
  const entries = page.getByLabel("YouTube links or video IDs");
  const playlistUrl = page.getByLabel("Generated playlist link");
  await title.fill("Discovery Mix");
  await entries.fill([VIDEO_B, "lofi", "chill"].join("\n"));

  const expectedInitialUrl = `https://www.youtube.com/watch_videos?video_ids=${VIDEO_B}&title=Discovery%20Mix`;
  await expect(playlistUrl).toHaveValue(expectedInitialUrl);

  const tablist = page.getByRole("tablist", { name: "Search result tabs" });
  await expect(tablist.getByRole("tab", { name: "lofi" })).toBeVisible({ timeout: 5000 });
  await expect(tablist.getByRole("tab", { name: "chill" })).toBeVisible({ timeout: 5000 });
  await expect(tablist.getByRole("tab")).toHaveCount(3); // All + 2 terms

  // No video is added automatically
  await expect(playlistUrl).toHaveValue(expectedInitialUrl);
  await expect(page.locator("#playlist-count")).toHaveText("Playlist size: 1 video");

  await tablist.getByRole("tab", { name: "lofi" }).click();
  const results = page.getByRole("list", { name: "Video results" });
  const alphaResult = results.getByRole("button", { name: /Alpha Lofi One/ });
  await expect(alphaResult).toBeVisible();
  await alphaResult.click();
  await page.getByRole("button", { name: "Add current video to playlist" }).click();
  await expect(page.locator("#playlist-count")).toHaveText("Playlist size: 2 videos");
  await expect(playlistUrl).toHaveValue(
    `https://www.youtube.com/watch_videos?video_ids=${VIDEO_B},${VIDEO_A}&title=Discovery%20Mix`,
  );

  // Removing an unrecognized line removes its search term tab
  await entries.fill([VIDEO_B, "lofi"].join("\n"));
  await expect(tablist.getByRole("tab", { name: "chill" })).toHaveCount(0, { timeout: 5000 });
  await expect(tablist.getByRole("tab")).toHaveCount(2);
});
