export const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;
export const MAX_PLAYLIST_URL_LENGTH = 2048;

export const INVALID_ENTRY_REASON = "Not a recognized YouTube link or video ID.";
export const PLAYLIST_URL_REASON = "Playlist URLs without a video are not supported.";
export const INVALID_VIDEO_ID_REASON = "Invalid YouTube video ID.";
export const DUPLICATE_ENTRY_REASON = "Duplicate video; first occurrence kept.";

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtu.be",
  "www.youtu.be",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);

const PATH_VIDEO_ROUTES = new Set(["shorts", "embed", "live", "v"]);

export function splitEntries(text) {
  return String(text ?? "")
    .split(/[\r\n,]+/)
    .map((segment) => segment.trim())
    .filter(Boolean);
}

function invalidEntry(raw, reason) {
  return { raw, videoId: null, reason };
}

function resultForId(raw, id) {
  if (typeof id === "string" && VIDEO_ID_PATTERN.test(id)) {
    return { raw, videoId: id, reason: null };
  }
  return invalidEntry(raw, INVALID_VIDEO_ID_REASON);
}

export function parseYouTubeEntry(input) {
  const raw = String(input ?? "").trim();
  if (!raw) return invalidEntry(raw, INVALID_ENTRY_REASON);
  if (VIDEO_ID_PATTERN.test(raw)) return { raw, videoId: raw, reason: null };

  let url;
  try {
    url = new URL(raw);
  } catch {
    try {
      url = new URL(`https://${raw}`);
    } catch {
      return invalidEntry(raw, INVALID_ENTRY_REASON);
    }
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return invalidEntry(raw, INVALID_ENTRY_REASON);
  }

  const host = url.hostname.toLowerCase();
  if (!YOUTUBE_HOSTS.has(host)) return invalidEntry(raw, INVALID_ENTRY_REASON);

  const segments = url.pathname.split("/").filter(Boolean);

  if (host === "youtu.be" || host === "www.youtu.be") {
    return resultForId(raw, segments[0]);
  }

  const first = segments[0]?.toLowerCase();

  if (first === "watch") {
    const videoParam = url.searchParams.get("v");
    if (videoParam) return resultForId(raw, videoParam);
    if (url.searchParams.has("list")) return invalidEntry(raw, PLAYLIST_URL_REASON);
    return invalidEntry(raw, INVALID_ENTRY_REASON);
  }

  if (PATH_VIDEO_ROUTES.has(first)) {
    return resultForId(raw, segments[1]);
  }

  if (first === "playlist") {
    return invalidEntry(raw, PLAYLIST_URL_REASON);
  }

  return invalidEntry(raw, INVALID_ENTRY_REASON);
}

export function parseEntries(text, source = "manual") {
  const seen = new Set();
  return splitEntries(text).map((raw) => {
    const parsed = parseYouTubeEntry(raw);
    if (!parsed.videoId) {
      return { ...parsed, status: "invalid", source };
    }
    if (seen.has(parsed.videoId)) {
      return {
        ...parsed,
        status: "duplicate",
        reason: DUPLICATE_ENTRY_REASON,
        source,
      };
    }
    seen.add(parsed.videoId);
    return { ...parsed, status: "valid", source };
  });
}

export function buildYouTubeWatchUrl(videoId) {
  if (typeof videoId !== "string" || !VIDEO_ID_PATTERN.test(videoId)) return null;
  return `https://www.youtube.com/watch?v=${videoId}`;
}

export function buildRawPlaylistUrl(title, videoIds) {
  const trimmedTitle = String(title ?? "").trim();
  if (!trimmedTitle || !Array.isArray(videoIds)) return null;

  const uniqueIds = [];
  const seen = new Set();
  for (const id of videoIds) {
    if (typeof id === "string" && VIDEO_ID_PATTERN.test(id) && !seen.has(id)) {
      seen.add(id);
      uniqueIds.push(id);
    }
  }
  if (uniqueIds.length === 0) return null;

  return `https://www.youtube.com/watch_videos?video_ids=${uniqueIds.join(",")}&title=${encodeURIComponent(trimmedTitle)}`;
}

export function isPlaylistTooLong(title, videoIds) {
  const url = buildRawPlaylistUrl(title, videoIds);
  return Boolean(url && url.length > MAX_PLAYLIST_URL_LENGTH);
}

export function buildPlaylistUrl(title, videoIds) {
  const url = buildRawPlaylistUrl(title, videoIds);
  if (!url || url.length > MAX_PLAYLIST_URL_LENGTH) return null;
  return url;
}
