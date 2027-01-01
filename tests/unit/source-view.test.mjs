import test from "node:test";
import assert from "node:assert/strict";

import {
  SOURCE_VIEW_TIMEOUT_MS,
  SourceViewRequestError,
  extractExternalResources,
  fetchSourceView,
  looksLikeHtml,
  parseTargetUrl,
} from "../../src/assets/js/lib/source-view.js";

const HTML_FIXTURE = `<!doctype html>
<html>
<head>
  <link rel="stylesheet" href="/css/site.css">
  <link rel="preload" href="/css/other.css">
  <script src="/js/app.js"></script>
  <script>console.log("inline script");</script>
  <style>body { color: red; }</style>
</head>
<body><p>hello</p></body>
</html>`;

function htmlResponse(text) {
  return {
    ok: true,
    status: 200,
    headers: { get: (name) => (name.toLowerCase() === "content-type" ? "text/html; charset=utf-8" : null) },
    text: async () => text,
  };
}

function jsonResponse() {
  return {
    ok: true,
    status: 200,
    headers: { get: () => "application/json" },
    text: async () => JSON.stringify({ ok: true }),
  };
}

test("parseTargetUrl accepts http and https URLs", () => {
  const url = parseTargetUrl("https://example.com/page?a=1");
  assert.ok(url instanceof URL);
  assert.equal(url.protocol, "https:");
  assert.equal(parseTargetUrl("http://example.com/").protocol, "http:");
});

test("parseTargetUrl rejects empty, whitespace-only, malformed, and non-http(s) URLs", () => {
  assert.equal(parseTargetUrl(""), null);
  assert.equal(parseTargetUrl("   "), null);
  assert.equal(parseTargetUrl("not a url"), null);
  assert.equal(parseTargetUrl("data:text/html,<p>hi"), null);
  assert.equal(parseTargetUrl("about:blank"), null);
  assert.equal(parseTargetUrl("javascript:alert(1)"), null);
});

test("looksLikeHtml detects HTML documents", () => {
  assert.equal(looksLikeHtml("<!doctype html><html><body></body></html>"), true);
  assert.equal(looksLikeHtml("<html><head></head><body></body></html>"), true);
  assert.equal(looksLikeHtml("just some text"), false);
  assert.equal(looksLikeHtml("{"), false);
});

test("extractExternalResources lists only external stylesheet and script resources", () => {
  const { cssResources, jsResources } = extractExternalResources(
    HTML_FIXTURE,
    "https://example.com/",
  );
  assert.deepEqual(cssResources, ["https://example.com/css/site.css"]);
  assert.deepEqual(jsResources, ["https://example.com/js/app.js"]);
});

test("extractExternalResources resolves relative URLs against the base URL", () => {
  const html = '<link rel="stylesheet" href="css/site.css"><script src="js/app.js"></script>';
  const { cssResources, jsResources } = extractExternalResources(html, "https://example.com/dir/");
  assert.deepEqual(cssResources, ["https://example.com/dir/css/site.css"]);
  assert.deepEqual(jsResources, ["https://example.com/dir/js/app.js"]);
});

test("extractExternalResources deduplicates resources while preserving order", () => {
  const html = '<link rel="stylesheet" href="/a.css"><link rel="stylesheet" href="/a.css">';
  const { cssResources } = extractExternalResources(html, "https://example.com/");
  assert.deepEqual(cssResources, ["https://example.com/a.css"]);
});

test("fetchSourceView resolves a mocked HTML response with extracted resources", async () => {
  const targetUrl = new URL("https://example.com/page.html");
  const state = await fetchSourceView(targetUrl, {
    fetchImpl: async () => htmlResponse(HTML_FIXTURE),
  });
  assert.equal(state.html, HTML_FIXTURE);
  assert.deepEqual(state.cssResources, ["https://example.com/css/site.css"]);
  assert.deepEqual(state.jsResources, ["https://example.com/js/app.js"]);
});

test("fetchSourceView rejects a non-HTML response", async () => {
  const targetUrl = new URL("https://example.com/data.json");
  await assert.rejects(
    fetchSourceView(targetUrl, { fetchImpl: async () => jsonResponse() }),
    (error) => error instanceof SourceViewRequestError && error.code === "non-html",
  );
});

test("fetchSourceView rejects an unreachable target", async () => {
  const targetUrl = new URL("https://example.com/missing.html");
  await assert.rejects(
    fetchSourceView(targetUrl, { fetchImpl: async () => { throw new TypeError("Failed to fetch"); } }),
    (error) => error instanceof SourceViewRequestError && error.code === "unreachable",
  );
});

test("fetchSourceView rejects a non-ok HTTP status", async () => {
  const targetUrl = new URL("https://example.com/notfound.html");
  const failing = {
    ok: false,
    status: 404,
    headers: { get: () => null },
  };
  await assert.rejects(
    fetchSourceView(targetUrl, { fetchImpl: async () => failing }),
    (error) => error instanceof SourceViewRequestError && error.code === "unreachable",
  );
});

test("fetchSourceView times out when the request never resolves", async () => {
  const targetUrl = new URL("https://example.com/slow.html");
  const hangingFetch = (url, { signal }) =>
    new Promise((resolve, reject) => {
      signal.addEventListener("abort", () => {
        const error = new Error("The operation was aborted");
        error.name = "AbortError";
        reject(error);
      });
    });
  await assert.rejects(
    fetchSourceView(targetUrl, { fetchImpl: hangingFetch, timeoutMs: 5 }),
    (error) => error instanceof SourceViewRequestError && error.code === "timeout",
  );
});

test("SOURCE_VIEW_TIMEOUT_MS is a positive number", () => {
  assert.equal(typeof SOURCE_VIEW_TIMEOUT_MS, "number");
  assert.ok(SOURCE_VIEW_TIMEOUT_MS > 0);
});
