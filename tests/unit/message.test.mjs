import test from "node:test";
import assert from "node:assert/strict";

import { createMessage } from "../../src/assets/js/lib/message.js";

test("createMessage joins search terms with blank lines and appends the playlist link", () => {
  assert.equal(
    createMessage(["alpha", "beta"], "https://example.com/playlist"),
    "alpha\n\nbeta\n\nhttps://example.com/playlist",
  );
});

test("createMessage uses only non-empty search terms and omits the playlist link when missing", () => {
  assert.equal(createMessage(["alpha", "  ", "beta"], null), "alpha\n\nbeta");
});

test("createMessage returns just the playlist link when there are no search terms", () => {
  assert.equal(createMessage([], "https://example.com/playlist"), "https://example.com/playlist");
});

test("createMessage ignores non-string terms", () => {
  assert.equal(createMessage([123, "alpha"], null), "alpha");
});
