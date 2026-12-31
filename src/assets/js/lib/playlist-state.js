import {
  MAX_PLAYLIST_URL_LENGTH,
  buildRawPlaylistUrl,
  parseEntries,
} from "./youtube.js";

export const PLAYLIST_ERRORS = Object.freeze({
  TITLE_REQUIRED: "Enter a playlist title.",
  NO_VALID_VIDEOS: "Add at least one valid YouTube link or video ID.",
  URL_TOO_LONG: "The playlist link is too long. Remove some videos or shorten the title.",
});

export function createInitialPlaylistDraft() {
  return {
    title: "",
    entriesText: "",
    entries: [],
    validVideoIds: [],
    invalidEntries: [],
    duplicateEntries: [],
    playlistUrl: null,
    validationErrors: [],
    hasAttemptedGenerate: false,
  };
}

export function derivePlaylistDraft(input = {}) {
  const title = String(input.title ?? "");
  const entriesText = String(input.entriesText ?? "");
  const hasAttemptedGenerate = Boolean(input.hasAttemptedGenerate);
  const embeddedIds = new Set(
    Array.isArray(input.embeddedIds) ? input.embeddedIds : [],
  );

  const entries = parseEntries(entriesText).map((entry) =>
    entry.videoId && embeddedIds.has(entry.videoId)
      ? { ...entry, source: "embedded" }
      : entry,
  );

  const validVideoIds = entries
    .filter((entry) => entry.status === "valid")
    .map((entry) => entry.videoId);
  const invalidEntries = entries.filter((entry) => entry.status === "invalid");
  const duplicateEntries = entries.filter((entry) => entry.status === "duplicate");

  const validationErrors = [];
  if (!title.trim()) validationErrors.push(PLAYLIST_ERRORS.TITLE_REQUIRED);
  if (validVideoIds.length === 0) validationErrors.push(PLAYLIST_ERRORS.NO_VALID_VIDEOS);

  const rawUrl = buildRawPlaylistUrl(title, validVideoIds);
  if (rawUrl && rawUrl.length > MAX_PLAYLIST_URL_LENGTH) {
    validationErrors.push(PLAYLIST_ERRORS.URL_TOO_LONG);
  }

  return {
    title,
    entriesText,
    entries,
    validVideoIds,
    invalidEntries,
    duplicateEntries,
    playlistUrl: validationErrors.length === 0 ? rawUrl : null,
    validationErrors,
    hasAttemptedGenerate,
  };
}
