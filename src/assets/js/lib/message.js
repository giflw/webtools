export function createMessage(searchTerms, playlistLink) {
  const terms = Array.isArray(searchTerms) ? searchTerms : [];
  const parts = [];

  for (const term of terms) {
    if (typeof term !== "string") continue;
    const trimmed = term.trim();
    if (trimmed) parts.push(trimmed);
  }

  if (typeof playlistLink === "string" && playlistLink.trim()) {
    parts.push(playlistLink.trim());
  }

  return parts.join("\n\n");
}
