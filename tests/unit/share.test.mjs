import test from "node:test";
import assert from "node:assert/strict";

import {
  SHARE_OPTIONS,
  buildShareLines,
  buildShareMessage,
  buildShareTargets,
} from "../../src/assets/js/lib/share.js";

const ID_A = "dQw4w9WgXcQ";
const ID_B = "9bZkp7q19f0";

test("share options are exactly copy, whatsapp, telegram, email", () => {
  assert.deepEqual(SHARE_OPTIONS, ["copy", "whatsapp", "telegram", "email"]);
});

test("buildShareLines uses known video titles and falls back to video IDs", () => {
  const titles = new Map([[ID_A, "Alpha Lofi One"]]);
  assert.deepEqual(buildShareLines([ID_A, ID_B], titles), ["Alpha Lofi One", ID_B]);
  assert.deepEqual(buildShareLines([ID_A], {}), [ID_A]);
});

test("buildShareMessage joins video titles with newlines and appends link after a blank line", () => {
  const titles = new Map([[ID_A, "Alpha Lofi One 🌍"], [ID_B, "Beta Mix"]]);
  const link = "https://www.youtube.com/watch_videos?video_ids=dQw4w9WgXcQ,9bZkp7q19f0&title=My%20Mix";
  assert.equal(
    buildShareMessage([ID_A, ID_B], titles, link),
    `Alpha Lofi One 🌍\nBeta Mix\n\n${link}`,
  );
});

test("buildShareMessage returns empty string for empty content", () => {
  assert.equal(buildShareMessage([], new Map(), null), "");
});

test("buildShareTargets encodes message for WhatsApp, Telegram, and email", () => {
  const message = "Alpha & Beta 🌍\n\nhttps://example.com/?a=1&b=2";
  const targets = buildShareTargets(message, "My Mix 🚗");
  assert.equal(targets.whatsapp, `https://wa.me/?text=${encodeURIComponent(message)}`);
  assert.equal(targets.telegram, `https://t.me/share/url?text=${encodeURIComponent(message)}`);
  assert.equal(
    targets.email,
    `mailto:?subject=${encodeURIComponent("My Mix 🚗")}&body=${encodeURIComponent(message)}`,
  );
});
