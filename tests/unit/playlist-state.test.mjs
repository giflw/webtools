import test from "node:test";
import assert from "node:assert/strict";

import {
  PLAYLIST_ERRORS,
  createInitialPlaylistDraft,
  derivePlaylistDraft,
} from "../../src/assets/js/lib/playlist-state.js";

const ID_A = "dQw4w9WgXcQ";
const ID_B = "9bZkp7q19f0";

test("createInitialPlaylistDraft returns the neutral empty draft", () => {
  assert.deepEqual(createInitialPlaylistDraft(), {
    title: "",
    entriesText: "",
    entries: [],
    validVideoIds: [],
    invalidEntries: [],
    duplicateEntries: [],
    playlistUrl: null,
    validationErrors: [],
    hasAttemptedGenerate: false,
  });
});

test("derivePlaylistDraft derives valid entries, invalid entries, duplicates, and the playlist URL", () => {
  const entriesText = [
    `https://www.youtube.com/watch?v=${ID_A}&t=10s`,
    `https://youtu.be/${ID_B}`,
    `https://www.youtube.com/shorts/${ID_A}`,
    "not-a-video-link",
  ].join("\n");

  const draft = derivePlaylistDraft({
    title: "  My Mix 🎵 ",
    entriesText,
    hasAttemptedGenerate: true,
  });

  assert.equal(draft.title, "  My Mix 🎵 ");
  assert.equal(draft.entriesText, entriesText);
  assert.equal(draft.hasAttemptedGenerate, true);
  assert.deepEqual(draft.validVideoIds, [ID_A, ID_B]);
  assert.equal(draft.entries.length, 4);
  assert.equal(draft.invalidEntries.length, 1);
  assert.equal(draft.invalidEntries[0].raw, "not-a-video-link");
  assert.equal(draft.duplicateEntries.length, 1);
  assert.equal(draft.duplicateEntries[0].raw, `https://www.youtube.com/shorts/${ID_A}`);
  assert.deepEqual(draft.validationErrors, []);
  assert.equal(
    draft.playlistUrl,
    `https://www.youtube.com/watch_videos?video_ids=${ID_A},${ID_B}&title=${encodeURIComponent("My Mix 🎵")}`,
  );
});

test("derivePlaylistDraft marks embedded entries by video ID", () => {
  const draft = derivePlaylistDraft({
    title: "Mix",
    entriesText: `https://www.youtube.com/watch?v=${ID_A}\nhttps://www.youtube.com/watch?v=${ID_B}`,
    embeddedIds: [ID_B],
  });

  assert.equal(draft.entries[0].source, "manual");
  assert.equal(draft.entries[1].source, "embedded");
});

test("derivePlaylistDraft reports title and no-valid-video errors", () => {
  const empty = derivePlaylistDraft({});
  assert.deepEqual(empty.validationErrors, [
    PLAYLIST_ERRORS.TITLE_REQUIRED,
    PLAYLIST_ERRORS.NO_VALID_VIDEOS,
  ]);
  assert.equal(empty.playlistUrl, null);

  const whitespaceTitle = derivePlaylistDraft({ title: "   ", entriesText: ID_A });
  assert.deepEqual(whitespaceTitle.validationErrors, [PLAYLIST_ERRORS.TITLE_REQUIRED]);
  assert.equal(whitespaceTitle.playlistUrl, null);

  const onlyInvalid = derivePlaylistDraft({ title: "Title", entriesText: "not-a-video-link" });
  assert.deepEqual(onlyInvalid.validationErrors, [PLAYLIST_ERRORS.NO_VALID_VIDEOS]);
  assert.equal(onlyInvalid.playlistUrl, null);
});

test("derivePlaylistDraft blocks URLs that exceed the length limit and keeps the inputs", () => {
  const title = "a".repeat(2100);
  const draft = derivePlaylistDraft({ title, entriesText: ID_A, hasAttemptedGenerate: true });

  assert.deepEqual(draft.validationErrors, [PLAYLIST_ERRORS.URL_TOO_LONG]);
  assert.equal(draft.playlistUrl, null);
  assert.equal(draft.title, title);
  assert.deepEqual(draft.validVideoIds, [ID_A]);
});

test("derivePlaylistDraft updates the playlist link when inputs change", () => {
  const first = derivePlaylistDraft({ title: "One", entriesText: ID_A });
  const second = derivePlaylistDraft({ title: "Two", entriesText: `${ID_A}\n${ID_B}` });

  assert.notEqual(first.playlistUrl, second.playlistUrl);
  assert.match(second.playlistUrl, /video_ids=dQw4w9WgXcQ,9bZkp7q19f0/);
  assert.match(second.playlistUrl, /title=Two$/);
});
