import test from "node:test";
import assert from "node:assert/strict";

import {
  DUPLICATE_ENTRY_REASON,
  INVALID_ENTRY_REASON,
  INVALID_VIDEO_ID_REASON,
  MAX_PLAYLIST_URL_LENGTH,
  PLAYLIST_URL_REASON,
  buildPlaylistUrl,
  buildRawPlaylistUrl,
  buildYouTubeWatchUrl,
  isPlaylistTooLong,
  parseEntries,
  parseYouTubeEntry,
  splitEntries,
} from "../../src/assets/js/lib/youtube.js";

const ID_A = "dQw4w9WgXcQ";
const ID_B = "9bZkp7q19f0";
const ID_C = "M7lc1UVf-VE";

test("splitEntries splits on newlines only and trims blank entries", () => {
  assert.deepEqual(splitEntries(" a \n b\r\n\n c "), ["a", "b", "c"]);
  assert.deepEqual(splitEntries("dQw4w9WgXcQ,9bZkp7q19f0"), ["dQw4w9WgXcQ,9bZkp7q19f0"]);
  assert.deepEqual(splitEntries(""), []);
  assert.deepEqual(splitEntries(null), []);
});

test("parseYouTubeEntry accepts every supported YouTube link form and bare IDs", () => {
  const cases = [
    [ID_A, ID_A],
    [`https://www.youtube.com/watch?v=${ID_A}`, ID_A],
    [`https://www.youtube.com/watch?v=${ID_A}&t=42s`, ID_A],
    [`youtube.com/watch?v=${ID_A}`, ID_A],
    [`https://m.youtube.com/watch?v=${ID_A}`, ID_A],
    [`https://music.youtube.com/watch?v=${ID_A}`, ID_A],
    [`https://youtu.be/${ID_B}?si=test`, ID_B],
    [`https://www.youtube.com/shorts/${ID_B}`, ID_B],
    [`https://www.youtube.com/embed/${ID_C}?start=10`, ID_C],
    [`https://www.youtube-nocookie.com/embed/${ID_C}`, ID_C],
    [`https://www.youtube.com/live/${ID_C}?feature=share`, ID_C],
    [`https://www.youtube.com/v/${ID_A}`, ID_A],
    [`HTTPS://WWW.YOUTUBE.COM/watch?v=${ID_A}`, ID_A],
  ];

  for (const [input, expectedId] of cases) {
    assert.deepEqual(parseYouTubeEntry(input), {
      raw: input,
      videoId: expectedId,
      reason: null,
    });
  }
});

test("parseYouTubeEntry rejects non-video URLs, playlist-only URLs, and malformed IDs", () => {
  assert.equal(parseYouTubeEntry("not-a-video-link").videoId, null);
  assert.equal(parseYouTubeEntry("not-a-video-link").reason, INVALID_ENTRY_REASON);

  assert.equal(
    parseYouTubeEntry(`https://example.com/watch?v=${ID_A}`).reason,
    INVALID_ENTRY_REASON,
  );
  assert.equal(
    parseYouTubeEntry("https://www.youtube.com/playlist?list=PL123").reason,
    PLAYLIST_URL_REASON,
  );
  assert.equal(
    parseYouTubeEntry("https://www.youtube.com/watch?list=PL123").reason,
    PLAYLIST_URL_REASON,
  );
  assert.equal(
    parseYouTubeEntry("https://www.youtube.com/watch?v=bad").reason,
    INVALID_VIDEO_ID_REASON,
  );
  assert.equal(
    parseYouTubeEntry("https://www.youtube.com/shorts/bad").reason,
    INVALID_VIDEO_ID_REASON,
  );
  assert.equal(
    parseYouTubeEntry("https://youtu.be/").reason,
    INVALID_VIDEO_ID_REASON,
  );
  assert.equal(
    parseYouTubeEntry("https://www.youtube.com/@somechannel").reason,
    INVALID_ENTRY_REASON,
  );
});

test("parseEntries deduplicates by video ID and keeps first occurrence order", () => {
  const entries = parseEntries(
    [
      ID_A,
      `https://youtu.be/${ID_A}`,
      "not-a-video-link",
      `https://www.youtube.com/watch?v=${ID_B}`,
      `https://www.youtube.com/shorts/${ID_A}`,
    ].join("\n"),
  );

  assert.deepEqual(
    entries.map((entry) => [entry.videoId, entry.status, entry.source]),
    [
      [ID_A, "valid", "manual"],
      [ID_A, "duplicate", "manual"],
      [null, "invalid", "manual"],
      [ID_B, "valid", "manual"],
      [ID_A, "duplicate", "manual"],
    ],
  );
  assert.equal(entries[0].reason, null);
  assert.equal(entries[1].reason, DUPLICATE_ENTRY_REASON);
  assert.equal(entries[2].reason, INVALID_ENTRY_REASON);
  assert.equal(entries[4].raw, `https://www.youtube.com/shorts/${ID_A}`);
});

test("parseEntries can mark entries with a source", () => {
  const entries = parseEntries(`https://www.youtube.com/watch?v=${ID_A}`, "embedded");
  assert.equal(entries[0].source, "embedded");
});

test("buildRawPlaylistUrl preserves order and encodes titles with special characters", () => {
  const title = "  Road Trip 🚗 — Café 日本語  ";
  const url = buildRawPlaylistUrl(title, [ID_A, ID_B]);

  assert.equal(
    url,
    `https://www.youtube.com/watch_videos?video_ids=${ID_A},${ID_B}&title=${encodeURIComponent(
      "Road Trip 🚗 — Café 日本語",
    )}`,
  );
  assert.equal(buildRawPlaylistUrl("   ", [ID_A]), null);
  assert.equal(buildRawPlaylistUrl("Title", []), null);
});

test("playlist URL builders ignore invalid IDs and enforce the 2048-character limit", () => {
  assert.equal(buildRawPlaylistUrl("Title", [ID_A, "bad", ID_B]), buildRawPlaylistUrl("Title", [ID_A, ID_B]));
  assert.equal(buildYouTubeWatchUrl(ID_A), `https://www.youtube.com/watch?v=${ID_A}`);
  assert.equal(buildYouTubeWatchUrl("bad"), null);

  const prefix = `https://www.youtube.com/watch_videos?video_ids=${ID_A}&title=`;
  const exactTitle = "a".repeat(MAX_PLAYLIST_URL_LENGTH - prefix.length);
  const tooLongTitle = "a".repeat(MAX_PLAYLIST_URL_LENGTH - prefix.length + 1);

  assert.equal(buildRawPlaylistUrl(exactTitle, [ID_A]).length, MAX_PLAYLIST_URL_LENGTH);
  assert.equal(buildPlaylistUrl(exactTitle, [ID_A]).length, MAX_PLAYLIST_URL_LENGTH);
  assert.equal(isPlaylistTooLong(exactTitle, [ID_A]), false);

  assert.equal(buildPlaylistUrl(tooLongTitle, [ID_A]), null);
  assert.equal(isPlaylistTooLong(tooLongTitle, [ID_A]), true);
  assert.equal(buildRawPlaylistUrl(tooLongTitle, [ID_A]).length, MAX_PLAYLIST_URL_LENGTH + 1);
});
