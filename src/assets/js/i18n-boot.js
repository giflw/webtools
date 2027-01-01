import { initI18n } from "./lib/i18n.js";

const scopeMeta = document.querySelector('meta[name="i18n-scope"]');
const baseMeta = document.querySelector('meta[name="base-path"]');

initI18n({
  doc: document,
  nav: navigator,
  basePath: baseMeta?.content || "/",
  scope: scopeMeta?.content || "site",
});
