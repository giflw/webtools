import test from "node:test";
import assert from "node:assert/strict";

import {
  closeTabByKey,
  findTabIndexByKey,
  normalizeTabKey,
  selectOrCreateTab,
} from "../../src/assets/js/lib/search-tabs.js";

test("normalizeTabKey trims and lowercases terms", () => {
  assert.equal(normalizeTabKey("  LoFi  "), "lofi");
  assert.equal(normalizeTabKey("dQw4w9WgXcQ"), "dqw4w9wgxcq");
});

test("closeTabByKey discards cached results and selects the next tab or default view", () => {
  const tabs = [
    { query: "lofi", results: [{ videoId: "a" }] },
    { query: "chill", results: [{ videoId: "b" }] },
  ];
  const first = closeTabByKey(tabs, 0, " LOFI ");
  assert.equal(first.closed, true);
  assert.deepEqual(first.tabs.map((t) => t.query), ["chill"]);
  assert.equal(first.activeTabIndex, 0);

  const last = closeTabByKey(first.tabs, 0, "chill");
  assert.deepEqual(last.tabs, []);
  assert.equal(last.activeTabIndex, -1);

  const missing = closeTabByKey(tabs, 0, "unknown");
  assert.equal(missing.closed, false);
  assert.equal(missing.tabs.length, 2);
});

test("selectOrCreateTab selects existing matching tab without duplicating", () => {
  const tabs = [{ query: "lofi", results: [] }];
  const existing = selectOrCreateTab(tabs, "  LOFI  ");
  assert.equal(existing.created, false);
  assert.equal(existing.activeTabIndex, 0);
  assert.equal(existing.tabs.length, 1);

  const created = selectOrCreateTab(tabs, "dQw4w9WgXcQ");
  assert.equal(created.created, true);
  assert.equal(created.activeTabIndex, 1);
  assert.equal(created.tabs.length, 2);
  assert.equal(findTabIndexByKey(created.tabs, "DQW4W9WGXCQ"), 1);
});
