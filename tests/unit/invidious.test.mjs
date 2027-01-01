import test from "node:test";
import assert from "node:assert/strict";

import {
  INSTANCES_URL,
  REQUEST_TIMEOUT_MS,
  RequestError,
  buildEmbedUrl,
  buildSearchUrl,
  buildTrendingUrl,
  buildYouTubeWatchUrl,
  fetchJson,
  formatInstanceLabel,
  normalizeInstances,
  normalizeSearchResults,
  selectDefaultInstance,
} from "../../src/assets/js/lib/invidious.js";

const ID_A = "dQw4w9WgXcQ";
const ID_B = "9bZkp7q19f0";
const ID_C = "M7lc1UVf-VE";

test("constants expose the official instances endpoint and timeout", () => {
  assert.equal(INSTANCES_URL, "https://api.invidious.io/instances.json?sort_by=type,users");
  assert.equal(REQUEST_TIMEOUT_MS, 5_000);
});

test("normalizeInstances keeps only valid HTTPS entries, normalizes flags, and deduplicates", () => {
  const payload = [
    [
      "good.example",
      {
        uri: "https://good.example/",
        type: "https",
        api: true,
        cors: true,
        monitor: { down: false },
      },
    ],
    [
      "duplicate.example",
      {
        uri: "https://good.example",
        type: "https",
        api: true,
        cors: true,
        monitor: { down: false },
      },
    ],
    [
      "unknown.example",
      { uri: "https://unknown.example", type: "https" },
    ],
    [
      "api-off.example",
      {
        uri: "https://api-off.example/prefix/",
        type: "https",
        api: false,
        cors: true,
        monitor: { down: false },
      },
    ],
    [
      "down.example",
      {
        uri: "https://down.example",
        type: "https",
        api: true,
        cors: true,
        monitor: { down: true },
      },
    ],
    [
      "insecure.example",
      { uri: "http://insecure.example", type: "http", api: true, cors: true },
    ],
    ["bad-uri.example", { uri: "not a url", type: "https" }],
    ["no-type.example", { uri: "https://no-type.example" }],
    ["not-an-object", null],
    "ignored-entry",
  ];

  const instances = normalizeInstances(payload);

  assert.deepEqual(
    instances.map((instance) => instance.host),
    ["good.example", "unknown.example", "api-off.example", "down.example"],
  );
  assert.deepEqual(instances[0], {
    host: "good.example",
    uri: "https://good.example",
    apiSupported: true,
    corsSupported: true,
    down: false,
  });
  assert.deepEqual(instances[1], {
    host: "unknown.example",
    uri: "https://unknown.example",
    apiSupported: null,
    corsSupported: null,
    down: null,
  });
  assert.equal(instances[2].uri, "https://api-off.example/prefix");
  assert.equal(instances[2].apiSupported, false);
  assert.equal(instances[3].down, true);
  assert.deepEqual(normalizeInstances({ not: "an array" }), []);
});

test("selectDefaultInstance prefers reachable API/CORS-capable instances, then fallbacks", () => {
  const make = (host, overrides = {}) => ({
    host,
    uri: `https://${host}`,
    apiSupported: true,
    corsSupported: true,
    down: false,
    ...overrides,
  });

  assert.equal(selectDefaultInstance([]), null);
  assert.equal(
    selectDefaultInstance([
      make("down.example", { down: true }),
      make("api-off.example", { apiSupported: false }),
      make("healthy.example"),
    ]).host,
    "healthy.example",
  );
  assert.equal(
    selectDefaultInstance([
      make("down.example", { down: true }),
      make("api-off.example", { apiSupported: false }),
    ]).host,
    "api-off.example",
  );
  assert.equal(selectDefaultInstance([make("down.example", { down: true })]).host, "down.example");
});

test("formatInstanceLabel adds status hints when metadata is known", () => {
  assert.equal(
    formatInstanceLabel({
      host: "alpha.example",
      uri: "https://alpha.example",
      apiSupported: true,
      corsSupported: true,
      down: false,
    }),
    "alpha.example",
  );
  const label = formatInstanceLabel({
    host: "beta.example",
    uri: "https://beta.example",
    apiSupported: false,
    corsSupported: false,
    down: true,
  });
  assert.match(label, /beta\.example/);
  assert.match(label, /unavailable/i);
  assert.match(label, /API unavailable/i);
  assert.match(label, /CORS unavailable/i);
});

test("URL builders create safe HTTPS Invidious and YouTube URLs", () => {
  assert.equal(
    buildSearchUrl("https://alpha.example/", "  lofi beats "),
    "https://alpha.example/api/v1/search?q=lofi%20beats&type=video",
  );
  assert.equal(buildSearchUrl("http://alpha.example", "lofi"), null);
  assert.equal(buildSearchUrl("https://alpha.example", "   "), null);
  assert.equal(
    buildTrendingUrl("https://alpha.example/"),
    "https://alpha.example/api/v1/trending?type=video",
  );
  assert.equal(buildTrendingUrl("javascript:alert(1)"), null);
  assert.equal(
    buildEmbedUrl("https://alpha.example/", ID_A),
    `https://alpha.example/embed/${ID_A}`,
  );
  assert.equal(buildEmbedUrl("https://alpha.example", "bad"), null);
  assert.equal(buildEmbedUrl("http://alpha.example", ID_A), null);
  assert.equal(buildYouTubeWatchUrl(ID_A), `https://www.youtube.com/watch?v=${ID_A}`);
  assert.equal(buildYouTubeWatchUrl("bad"), null);
});

test("normalizeSearchResults filters non-video entries and safely normalizes fields", () => {
  const payload = [
    {
      type: "video",
      videoId: ID_A,
      title: "First video",
      author: "Alpha Author",
      videoThumbnails: [
        { url: "https://alpha.example/thumb-1.jpg", width: 120 },
        { url: "https://alpha.example/thumb-2.jpg", width: 480 },
      ],
    },
    {
      type: "video",
      videoId: ID_B,
      title: "",
      videoThumbnails: [
        { url: "javascript:alert(1)" },
        { url: "/thumbs/relative.jpg" },
      ],
    },
    { type: "channel", author: "Ignored channel" },
    { type: "video", videoId: "short", title: "Ignored invalid id" },
    {
      type: "video",
      videoId: ID_C,
      title: "Third video",
      author: 123,
      videoThumbnails: [{ url: "http://cdn.example/thumb.jpg" }],
    },
    {
      videoId: "M7lc1UVf-VF",
      title: "Video without a type",
      author: "No Type Author",
    },
    {
      type: "videoRenderer",
      videoId: "M7lc1UVf-VG",
      title: "Equivalent video result",
      author: "Renderer Author",
    },
    {
      type: "Video",
      videoId: "M7lc1UVf-VH",
      title: "Case-insensitive video type",
    },
    {
      type: "channel",
      videoId: "M7lc1UVf-VI",
      title: "Channel with a video-like id",
    },
  ];

  assert.deepEqual(normalizeSearchResults(payload, "https://alpha.example/"), [
    {
      videoId: ID_A,
      title: "First video",
      author: "Alpha Author",
      thumbnail: "https://alpha.example/thumb-1.jpg",
    },
    {
      videoId: ID_B,
      title: "(untitled)",
      author: "",
      thumbnail: "https://alpha.example/thumbs/relative.jpg",
    },
    {
      videoId: ID_C,
      title: "Third video",
      author: "",
      thumbnail: "http://cdn.example/thumb.jpg",
    },
    {
      videoId: "M7lc1UVf-VF",
      title: "Video without a type",
      author: "No Type Author",
      thumbnail: null,
    },
    {
      videoId: "M7lc1UVf-VG",
      title: "Equivalent video result",
      author: "Renderer Author",
      thumbnail: null,
    },
    {
      videoId: "M7lc1UVf-VH",
      title: "Case-insensitive video type",
      author: "",
      thumbnail: null,
    },
  ]);
  assert.deepEqual(normalizeSearchResults("nope"), []);
});

test("fetchJson classifies success, HTTP errors, invalid JSON, network errors, and timeouts", async () => {
  const ok = await fetchJson("https://example.test/data", {
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({ ok: true }),
    }),
  });
  assert.deepEqual(ok, { ok: true });

  await assert.rejects(
    fetchJson("https://example.test/data", {
      fetchImpl: async () => ({ ok: false, status: 503, json: async () => ({}) }),
    }),
    (error) => error instanceof RequestError && error.code === "http" && error.status === 503,
  );

  await assert.rejects(
    fetchJson("https://example.test/data", {
      fetchImpl: async () => ({
        ok: true,
        status: 200,
        json: async () => {
          throw new SyntaxError("bad json");
        },
      }),
    }),
    (error) => error instanceof RequestError && error.code === "invalid-json",
  );

  await assert.rejects(
    fetchJson("https://example.test/data", {
      fetchImpl: async () => {
        throw new TypeError("network down");
      },
    }),
    (error) => error instanceof RequestError && error.code === "network",
  );

  await assert.rejects(
    fetchJson("https://example.test/data", {
      timeoutMs: 20,
      fetchImpl: (_url, options) =>
        new Promise((_resolve, reject) => {
          options.signal.addEventListener("abort", () => {
            const error = new Error("aborted");
            error.name = "AbortError";
            reject(error);
          });
        }),
    }),
    (error) => error instanceof RequestError && error.code === "timeout",
  );

  await assert.rejects(
    fetchJson("https://example.test/data", {
      timeoutMs: 20,
      fetchImpl: async (_url, options) => ({
        ok: true,
        status: 200,
        json: () =>
          new Promise((_resolve, reject) => {
            options.signal.addEventListener("abort", () => {
              const error = new Error("aborted");
              error.name = "AbortError";
              reject(error);
            });
          }),
      }),
    }),
    (error) => error instanceof RequestError && error.code === "timeout",
  );

  const parseController = new AbortController();
  await assert.rejects(
    fetchJson("https://example.test/data", {
      timeoutMs: 1000,
      signal: parseController.signal,
      fetchImpl: async (_url, options) => ({
        ok: true,
        status: 200,
        json: () =>
          new Promise((_resolve, reject) => {
            options.signal.addEventListener("abort", () => {
              const error = new Error("aborted");
              error.name = "AbortError";
              reject(error);
            });
            parseController.abort();
          }),
      }),
    }),
    (error) => error instanceof RequestError && error.code === "aborted",
  );

  const controller = new AbortController();
  controller.abort();
  await assert.rejects(
    fetchJson("https://example.test/data", {
      signal: controller.signal,
      fetchImpl: async () => {
        throw new Error("should not be called");
      },
    }),
    (error) => error instanceof RequestError && error.code === "aborted",
  );
});
