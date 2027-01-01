export function createMessage(searchTerms, playlistLink) {
  const terms = Array.isArray(searchTerms) ? searchTerms : [];
  const parts = [];

  for (const term of terms) {
    if (typeof term !== "string") continue;
    const trimmed = term.trim();
    if (trimmed) parts.push(trimmed);
  }

  let message = parts.join("\n");

  if (typeof playlistLink === "string" && playlistLink.trim()) {
    if (message) message += "\n\n";
    message += playlistLink.trim();
  }

  return message;
}
