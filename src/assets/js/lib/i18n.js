export const SUPPORTED_LANGUAGES = ["en", "pt", "es"];

export const LANGUAGE_OPTIONS = [
  { code: "en", label: "English" },
  { code: "pt", label: "Português" },
  { code: "es", label: "Español" },
];

export function resolveLocale({ queryLang = "", browserLanguages = [] } = {}) {
  const rawQuery = typeof queryLang === "string" ? queryLang.trim() : "";
  const queryBase = rawQuery.toLowerCase().split("-")[0];
  const rawBrowser = Array.isArray(browserLanguages)
    ? browserLanguages.find(Boolean) || ""
    : String(browserLanguages || "");

  if (SUPPORTED_LANGUAGES.includes(queryBase)) {
    return { code: queryBase, source: "query", rawBrowserLocale: rawBrowser };
  }

  const browserBase = rawBrowser.trim().toLowerCase().split("-")[0];
  if (SUPPORTED_LANGUAGES.includes(browserBase)) {
    return { code: browserBase, source: "browser", rawBrowserLocale: rawBrowser };
  }

  return { code: "en", source: "fallback", rawBrowserLocale: rawBrowser };
}

function getByPath(obj, path) {
  if (!obj || typeof obj !== "object" || typeof path !== "string") return undefined;
  let value = obj;
  for (const part of path.split(".")) {
    if (value === null || typeof value !== "object" || !Object.prototype.hasOwnProperty.call(value, part)) {
      return undefined;
    }
    value = value[part];
  }
  return typeof value === "string" ? value : undefined;
}

export function lookupKey(bundles, scope, code, key, fallbackText) {
  const scopes = [scope, "site"].filter(Boolean);
  const languages = [...new Set([code, "en"])];
  for (const language of languages) {
    for (const candidateScope of scopes) {
      const value = getByPath(bundles?.[candidateScope]?.[language], key);
      if (value !== undefined) return value;
    }
  }
  return fallbackText;
}

export function buildResourceUrl(basePath, scope, language) {
  const prefix = String(basePath || "/").replace(/\/+$/, "") + "/";
  return `${prefix}assets/i18n/${scope}.${language}.json`;
}

export function withLanguageParam(href, code) {
  if (typeof href !== "string" || !href || href.startsWith("#") || href.startsWith("//")) {
    return href;
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(href)) return href;
  const sentinel = "https://i18n.invalid";
  const url = new URL(href, sentinel);
  if (url.origin !== sentinel) return href;
  url.searchParams.set("lang", code);
  return `${url.pathname}${url.search}${url.hash}`;
}

async function fetchJson(url, fetchImpl) {
  const response = await fetchImpl(url);
  if (!response.ok) return {};
  return response.json();
}

async function loadBundle(bundles, scope, language, basePath, fetchImpl) {
  if (bundles[scope]?.[language]) return;
  try {
    bundles[scope] = bundles[scope] || {};
    bundles[scope][language] = await fetchJson(
      buildResourceUrl(basePath, scope, language),
      fetchImpl,
    );
  } catch {
    bundles[scope][language] = {};
  }
}

export function applyTranslations(doc, bundles, scope, code) {
  for (const element of doc.querySelectorAll("[data-i18n]")) {
    const key = element.getAttribute("data-i18n");
    const label = element.querySelector(".button-label");
    const fallbackText = label ? label.textContent : element.textContent;
    const value = lookupKey(bundles, scope, code, key, fallbackText);
    if (value !== undefined) {
      if (label) {
        label.textContent = value;
      } else {
        element.textContent = value;
      }
    }
  }
  for (const element of doc.querySelectorAll("[data-i18n-short]")) {
    const key = element.getAttribute("data-i18n-short");
    const short = element.querySelector(".button-label-short");
    if (!short) continue;
    const value = lookupKey(bundles, scope, code, key, short.textContent);
    if (value !== undefined) short.textContent = value;
  }
  for (const [attr, target] of [
    ["data-i18n-placeholder", "placeholder"],
    ["data-i18n-aria-label", "aria-label"],
    ["data-i18n-title", "title"],
  ]) {
    for (const element of doc.querySelectorAll(`[${attr}]`)) {
      const key = element.getAttribute(attr);
      const value = lookupKey(bundles, scope, code, key, element.getAttribute(target));
      if (value !== undefined) element.setAttribute(target, value);
    }
  }
  doc.documentElement.lang = code;
}

function updateSelectorState(doc, code) {
  const select = doc.querySelector("#language-select");
  if (select) select.value = code;
}

export function rewriteInternalLinks(doc, code) {
  for (const link of doc.querySelectorAll('a[href]')) {
    const next = withLanguageParam(link.getAttribute("href"), code);
    if (next !== link.getAttribute("href")) link.setAttribute("href", next);
  }
}

export async function initI18n({
  doc = document,
  nav = navigator,
  basePath = "/",
  scope = "site",
  fetchImpl = fetch,
} = {}) {
  const queryLang = new URL(doc.location.href).searchParams.get("lang") || "";
  const browserLanguages = nav.languages?.length ? Array.from(nav.languages) : [nav.language || ""];
  let locale = resolveLocale({ queryLang, browserLanguages });
  const bundles = {};

  const scopes = [...new Set(["site", scope].filter(Boolean))];
  await Promise.all(
    scopes.flatMap((s) => ["en", locale.code].map((lang) => loadBundle(bundles, s, lang, basePath, fetchImpl))),
  );

  function applyAll() {
    applyTranslations(doc, bundles, scope, locale.code);
    updateSelectorState(doc, locale.code);
    if (locale.source === "query" || locale.code !== "en") {
      rewriteInternalLinks(doc, locale.code);
    }
  }

  applyAll();

  const select = doc.querySelector("#language-select");
  if (select) {
    select.addEventListener("change", async () => {
      const code = select.value;
      if (!SUPPORTED_LANGUAGES.includes(code)) return;
      const url = new URL(doc.location.href);
      url.searchParams.set("lang", code);
      doc.defaultView.history.replaceState({}, "", url.toString());
      locale = { code, source: "query", rawBrowserLocale: locale.rawBrowserLocale };
      await Promise.all(
        scopes.flatMap((s) => loadBundle(bundles, s, code, basePath, fetchImpl)),
      );
      applyAll();
    });
  }

  return locale;
}
