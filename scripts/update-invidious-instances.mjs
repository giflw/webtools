#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const INSTANCES_URL = "https://api.invidious.io/instances.json?sort_by=type,users";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outPath = path.resolve(__dirname, "../src/assets/js/lib/invidious-instances.static.js");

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

function normalizeInstances(payload) {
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
    const host = typeof rawHost === "string" && rawHost.trim() ? rawHost.trim() : parsed.host;
    const monitor = metadata.monitor;
    results.push({
      host,
      uri: normalizedUri,
      apiSupported: typeof metadata.api === "boolean" ? metadata.api : null,
      corsSupported: typeof metadata.cors === "boolean" ? metadata.cors : null,
      down: monitor && typeof monitor === "object" && typeof monitor.down === "boolean" ? monitor.down : null,
    });
  }
  return results;
}

const response = await fetch(INSTANCES_URL, { headers: { Accept: "application/json" } });
if (!response.ok) {
  throw new Error(`Failed to fetch instances: ${response.status}`);
}
const payload = await response.json();
const instances = normalizeInstances(payload).filter((instance) => instance.down !== true && instance.apiSupported !== false);
if (instances.length === 0) {
  throw new Error("No usable instances returned; refusing to overwrite static list.");
}

const content = `// Generated from ${INSTANCES_URL}\n// Run: npm run update:invidious-instances\nexport const STATIC_INVIDIOUS_INSTANCES = ${JSON.stringify(instances, null, 2)};\n`;
await fs.writeFile(outPath, content, "utf8");
console.log(`Wrote ${instances.length} instances to ${path.relative(process.cwd(), outPath)}`);
