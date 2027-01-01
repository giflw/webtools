import { createMessage } from "./message.js";

export const SHARE_OPTIONS = ["copy", "whatsapp", "telegram", "email"];

export function buildShareLines(validVideoIds, titleMap) {
  if (!Array.isArray(validVideoIds)) return [];
  return validVideoIds.map((videoId) => {
    const title = titleMap instanceof Map ? titleMap.get(videoId) : titleMap?.[videoId];
    return typeof title === "string" && title.trim() ? title.trim() : videoId;
  });
}

export function buildShareMessage(validVideoIds, titleMap, playlistUrl) {
  return createMessage(buildShareLines(validVideoIds, titleMap), playlistUrl);
}

export function buildShareTargets(message, subject = "YouTube Playlist") {
  const encoded = encodeURIComponent(message || "");
  return {
    whatsapp: `https://wa.me/?text=${encoded}`,
    telegram: `https://t.me/share/url?text=${encoded}`,
    email: `mailto:?subject=${encodeURIComponent(subject)}&body=${encoded}`,
  };
}
