import { VIDEO_ID_PATTERN } from "./youtube.js";

export { buildYouTubeWatchUrl } from "./youtube.js";

export const INSTANCES_URL = "https://api.invidious.io/instances.json?sort_by=type,users";
export const REQUEST_TIMEOUT_MS = 5_000;

export class RequestError extends Error {
  constructor(message, code, options = {}) {
    super(message);
    this.name = "RequestError";
    this.code = code;
    if (options.status !== undefined) this.status = options.status;
    if (options.cause !== undefined) this.cause = options.cause;
  }
}

function normalizeBaseUri(uri) {
  if (typeof uri !== "string" || !uri.trim()) return null;
  try {
    const url = new URL(uri.trim());
    if (url.protocol !== "https:") return null;
    const pathname = url.pathname.replace(/\/+$/, "");
    return `${url.origin}${pathname}`;
  } catch {
    return null;
  }
}

export function normalizeInstances(payload) {
  if (!Array.isArray(payload)) return [];

  const results = [];
  const seen = new Set();

  for (const entry of payload) {
    if (!Array.isArray(entry) || entry.length < 2) continue;
    const [rawHost, metadata] = entry;
    if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) continue;
    if (metadata.type !== "https") continue;

    const normalizedUri = normalizeBaseUri(metadata.uri);
    if (!normalizedUri) continue;

    const parsed = new URL(normalizedUri);
    const dedupeKey = parsed.host.toLowerCase();
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const host =
      typeof rawHost === "string" && rawHost.trim() ? rawHost.trim() : parsed.host;
    const monitor = metadata.monitor;

    results.push({
      host,
      uri: normalizedUri,
      apiSupported: typeof metadata.api === "boolean" ? metadata.api : null,
      corsSupported: typeof metadata.cors === "boolean" ? metadata.cors : null,
      down:
        monitor && typeof monitor === "object" && typeof monitor.down === "boolean"
          ? monitor.down
          : null,
    });
  }

  return results;
}

export function selectDefaultInstance(instances) {
  if (!Array.isArray(instances) || instances.length === 0) return null;

  const preferred = instances.find(
    (instance) =>
      instance.down !== true &&
      instance.apiSupported !== false &&
      instance.corsSupported !== false,
  );
  if (preferred) return preferred;

  const reachable = instances.find((instance) => instance.down !== true);
  if (reachable) return reachable;

  return instances[0] ?? null;
}

export function formatInstanceLabel(instance) {
  const labels = [];
  if (instance.down === true) labels.push("unavailable");
  if (instance.apiSupported === false) labels.push("API unavailable");
  if (instance.corsSupported === false) labels.push("CORS unavailable");
  return labels.length > 0
    ? `${instance.host} (${labels.join("; ")})`
    : instance.host;
}

export function buildSearchUrl(baseUri, query) {
  const base = normalizeBaseUri(baseUri);
  const trimmedQuery = typeof query === "string" ? query.trim() : "";
  if (!base || !trimmedQuery) return null;
  return `${base}/api/v1/search?q=${encodeURIComponent(trimmedQuery)}&type=video`;
}

export function buildTrendingUrl(baseUri) {
  const base = normalizeBaseUri(baseUri);
  if (!base) return null;
  return `${base}/api/v1/trending?type=video`;
}

export function buildEmbedUrl(baseUri, videoId) {
  const base = normalizeBaseUri(baseUri);
  if (!base || typeof videoId !== "string" || !VIDEO_ID_PATTERN.test(videoId)) {
    return null;
  }
  return `${base}/embed/${videoId}`;
}

function normalizeThumbnail(rawUrl, baseUrl) {
  if (typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const url = trimmed.startsWith("/")
      ? baseUrl
        ? new URL(trimmed, baseUrl)
        : null
      : new URL(trimmed, baseUrl ?? undefined);
    if (!url) return null;
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function normalizeSearchResults(payload, baseUri = null) {
  if (!Array.isArray(payload)) return [];

  let baseUrl = null;
  if (typeof baseUri === "string" && baseUri.trim()) {
    try {
      const parsed = new URL(baseUri);
      if (parsed.protocol === "https:") baseUrl = parsed;
    } catch {
      baseUrl = null;
    }
  }

  const results = [];
  for (const item of payload) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;

    const rawType = item.type;
    const normalizedType =
      typeof rawType === "string" ? rawType.trim().toLowerCase() : "";
    if (
      rawType !== undefined &&
      rawType !== null &&
      (typeof rawType !== "string" ||
        (normalizedType !== "" && !normalizedType.includes("video")))
    ) {
      continue;
    }

    const videoId = typeof item.videoId === "string" ? item.videoId : "";
    if (!VIDEO_ID_PATTERN.test(videoId)) continue;

    const rawTitle = typeof item.title === "string" ? item.title.trim() : "";
    const title = rawTitle || "(untitled)";
    const author = typeof item.author === "string" ? item.author.trim() : "";

    let thumbnail = null;
    if (Array.isArray(item.videoThumbnails)) {
      for (const candidate of item.videoThumbnails) {
        if (!candidate || typeof candidate !== "object") continue;
        const normalized = normalizeThumbnail(candidate.url, baseUrl);
        if (normalized) {
          thumbnail = normalized;
          break;
        }
      }
    }

    results.push({ videoId, title, author, thumbnail });
  }

  return results;
}

export async function fetchJson(
  url,
  { fetchImpl = fetch, timeoutMs = REQUEST_TIMEOUT_MS, signal } = {},
) {
  if (!url) throw new RequestError("Missing request URL.", "invalid-url");
  if (signal?.aborted) throw new RequestError("Request was aborted.", "aborted");

  const controller = new AbortController();
  let timedOut = false;
  let timer = null;

  const onExternalAbort = () => controller.abort();
  if (signal) signal.addEventListener("abort", onExternalAbort, { once: true });

  if (timeoutMs > 0) {
    timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);
  }

  try {
    const response = await fetchImpl(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      throw new RequestError(
        `Request failed with status ${response.status}.`,
        "http",
        { status: response.status },
      );
    }

    try {
      return await response.json();
    } catch (error) {
      if (timedOut) {
        throw new RequestError("Request timed out.", "timeout", { cause: error });
      }
      if (controller.signal.aborted) {
        throw new RequestError("Request was aborted.", "aborted", { cause: error });
      }
      throw new RequestError("Response was not valid JSON.", "invalid-json", {
        cause: error,
      });
    }
  } catch (error) {
    if (error instanceof RequestError) throw error;
    if (timedOut) {
      throw new RequestError("Request timed out.", "timeout", { cause: error });
    }
    if (controller.signal.aborted) {
      throw new RequestError("Request was aborted.", "aborted", { cause: error });
    }
    throw new RequestError("Network request failed.", "network", { cause: error });
  } finally {
    if (timer) clearTimeout(timer);
    if (signal) signal.removeEventListener("abort", onExternalAbort);
  }
}

export async function fetchInstances(options = {}) {
  const payload = await fetchJson(INSTANCES_URL, options);
  const instances = normalizeInstances(payload);
  if (instances.length === 0) {
    throw new RequestError("No public HTTPS Invidious instances were returned.", "empty");
  }
  return instances;
}

export async function searchVideos(baseUri, query, options = {}) {
  const url = buildSearchUrl(baseUri, query);
  if (!url) throw new RequestError("Invalid search request.", "invalid-url");
  const payload = await fetchJson(url, options);
  return normalizeSearchResults(payload, baseUri);
}

export async function fetchTrendingVideos(baseUri, options = {}) {
  const url = buildTrendingUrl(baseUri);
  if (!url) throw new RequestError("Invalid trending request.", "invalid-url");
  const payload = await fetchJson(url, options);
  return normalizeSearchResults(payload, baseUri);
}
