import test from "node:test";
import assert from "node:assert/strict";

import {
  LANGUAGE_OPTIONS,
  SUPPORTED_LANGUAGES,
  buildResourceUrl,
  lookupKey,
  resolveLocale,
  withLanguageParam,
} from "../../src/assets/js/lib/i18n.js";

test("supported languages are en, pt, es with native-spelling labels", () => {
  assert.deepEqual(SUPPORTED_LANGUAGES, ["en", "pt", "es"]);
  assert.deepEqual(LANGUAGE_OPTIONS, [
    { code: "en", label: "English" },
    { code: "pt", label: "Português" },
    { code: "es", label: "Español" },
  ]);
});

test("resolveLocale prefers a valid query language over browser languages", () => {
  const locale = resolveLocale({
    queryLang: "es",
    browserLanguages: ["pt-BR", "en-US"],
  });
  assert.equal(locale.code, "es");
  assert.equal(locale.source, "query");
  assert.equal(locale.rawBrowserLocale, "pt-BR");
});

test("resolveLocale maps regional browser locales to base languages", () => {
  assert.equal(resolveLocale({ browserLanguages: ["pt-BR", "en"] }).code, "pt");
  assert.equal(resolveLocale({ browserLanguages: ["es-MX", "en"] }).code, "es");
  assert.equal(resolveLocale({ browserLanguages: ["en-GB"] }).code, "en");
  assert.equal(resolveLocale({ browserLanguages: ["pt-BR"] }).source, "browser");
});

test("resolveLocale falls back to English for unsupported or missing locales", () => {
  const fr = resolveLocale({ browserLanguages: ["fr-FR"] });
  assert.equal(fr.code, "en");
  assert.equal(fr.source, "fallback");
  const empty = resolveLocale({ browserLanguages: [] });
  assert.equal(empty.code, "en");
  assert.equal(empty.source, "fallback");
  const badQuery = resolveLocale({ queryLang: "de", browserLanguages: ["es"] });
  assert.equal(badQuery.code, "es");
  assert.equal(badQuery.source, "browser");
});

test("lookupKey resolves active scope, then English scope, then fallback text", () => {
  const bundles = {
    site: { pt: { home: { title: "Ferramentas" } }, en: { home: { title: "Tools", empty: "No tools" } } },
    tool: { pt: { heading: "Construtor" }, en: { heading: "Builder" } },
  };
  assert.equal(lookupKey(bundles, "tool", "pt", "heading"), "Construtor");
  assert.equal(lookupKey(bundles, "tool", "pt", "home.title"), "Ferramentas");
  assert.equal(lookupKey(bundles, "tool", "pt", "home.empty"), "No tools");
  assert.equal(lookupKey(bundles, "tool", "pt", "missing.key", "Original"), "Original");
  assert.equal(lookupKey(bundles, "tool", "pt", "missing.key"), undefined);
});

test("buildResourceUrl respects base paths and language codes", () => {
  assert.equal(buildResourceUrl("/", "site", "pt"), "/assets/i18n/site.pt.json");
  assert.equal(buildResourceUrl("/webtools/", "playlist-builder", "es"), "/webtools/assets/i18n/playlist-builder.es.json");
});

test("withLanguageParam adds language to internal links without duplicating it", () => {
  assert.equal(withLanguageParam("/tools/base64-tool/", "es"), "/tools/base64-tool/?lang=es");
  assert.equal(withLanguageParam("/webtools/?lang=pt#main", "es"), "/webtools/?lang=es#main");
  assert.equal(withLanguageParam("#main-content", "es"), "#main-content");
  assert.equal(withLanguageParam("https://example.com/page", "es"), "https://example.com/page");
});
