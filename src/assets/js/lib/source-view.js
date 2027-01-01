export const SOURCE_VIEW_TIMEOUT_MS = 5000;

export class SourceViewRequestError extends Error {
  constructor(message, code) {
    super(message);
    this.name = 'SourceViewRequestError';
    this.code = code;
  }
}

export function parseTargetUrl(raw) {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  let url;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  return url;
}

export function looksLikeHtml(text) {
  if (typeof text !== 'string') return false;
  return /<\s*(html|head|body)[\s>]/i.test(text) || /<!doctype/i.test(text);
}

function extractAttribute(tag, name) {
  const match = tag.match(new RegExp(`${name}\\s*=\\s*["']([^"']+)["']`, 'i'));
  return match ? match[1] : null;
}

function extractTagAttribute(tag, name, baseUrl) {
  const value = extractAttribute(tag, name);
  if (!value) return null;
  try {
    return new URL(value, baseUrl).toString();
  } catch {
    return value;
  }
}

function unique(values) {
  const seen = new Set();
  return values.filter((value) => {
    if (seen.has(value)) return false;
    seen.add(value);
    return true;
  });
}

export function extractExternalResources(html, baseUrl) {
  if (typeof html !== 'string') return { cssResources: [], jsResources: [] };
  const cssResources = [];
  const jsResources = [];
  const linkPattern = /<link\b[^>]*>/gi;
  const scriptPattern = /<script\b[^>]*>/gi;
  let match;
  while ((match = linkPattern.exec(html)) !== null) {
    const tag = match[0];
    if (!/rel\s*=\s*["']stylesheet["']/i.test(tag)) continue;
    const href = extractTagAttribute(tag, 'href', baseUrl);
    if (href) cssResources.push(href);
  }
  while ((match = scriptPattern.exec(html)) !== null) {
    const tag = match[0];
    const src = extractTagAttribute(tag, 'src', baseUrl);
    if (src) jsResources.push(src);
  }
  return { cssResources: unique(cssResources), jsResources: unique(jsResources) };
}

export async function fetchSourceView(targetUrl, options = {}) {
  const { fetchImpl = fetch, timeoutMs = SOURCE_VIEW_TIMEOUT_MS, signal } = options;
  if (!targetUrl || (targetUrl.protocol !== 'http:' && targetUrl.protocol !== 'https:')) {
    throw new SourceViewRequestError('Invalid target URL.', 'invalid-url');
  }

  const controller = new AbortController();
  let timedOut = false;
  let timer = null;
  const onExternalAbort = () => controller.abort();
  if (signal) signal.addEventListener('abort', onExternalAbort, { once: true });

  if (timeoutMs > 0) {
    timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);
  }

  try {
    const response = await fetchImpl(targetUrl, {
      signal: controller.signal,
      headers: { Accept: 'text/html' },
    });

    if (!response.ok) {
      throw new SourceViewRequestError(
        `Request failed with status ${response.status}.`,
        'unreachable',
      );
    }

    const contentType = typeof response.headers?.get === 'function'
      ? response.headers.get('content-type') || ''
      : '';
    if (!contentType.includes('text/html')) {
      throw new SourceViewRequestError('Response was not HTML.', 'non-html');
    }

    const html = await response.text();
    if (!looksLikeHtml(html)) {
      throw new SourceViewRequestError('Response was not HTML.', 'non-html');
    }

    const baseUrl = targetUrl.origin + '/';
    const { cssResources, jsResources } = extractExternalResources(html, baseUrl);
    return { html, cssResources, jsResources };
  } catch (error) {
    if (error instanceof SourceViewRequestError) throw error;
    if (timedOut || controller.signal.aborted) {
      throw new SourceViewRequestError('Request timed out.', 'timeout');
    }
    throw new SourceViewRequestError('Network request failed.', 'unreachable');
  } finally {
    if (timer) clearTimeout(timer);
    if (signal) signal.removeEventListener('abort', onExternalAbort);
  }
}

function setListItems(list, values) {
  list.textContent = '';
  for (const value of values) {
    const item = document.createElement('li');
    item.textContent = value;
    list.appendChild(item);
  }
}

export function initSourceView(root = document) {
  const form = root.querySelector('#source-view-form');
  const input = root.querySelector('#source-target-url');
  const requestButton = root.querySelector('#source-request');
  const clearButton = root.querySelector('#source-clear');
  const inputError = root.querySelector('#source-target-url-error');
  const status = root.querySelector('#source-status');
  const result = root.querySelector('#source-result');
  const htmlBox = root.querySelector('#source-html');
  const cssList = root.querySelector('#source-css-resources');
  const jsList = root.querySelector('#source-js-resources');

  function showInputError(message) {
    if (inputError) {
      inputError.textContent = message;
      inputError.hidden = false;
    }
    if (input) input.setAttribute('aria-invalid', 'true');
  }

  function hideInputError() {
    if (inputError) {
      inputError.textContent = '';
      inputError.hidden = true;
    }
    if (input) input.removeAttribute('aria-invalid');
  }

  function showStatus(message) {
    if (status) {
      status.textContent = message;
    }
  }

  function renderResult(state) {
    if (htmlBox) htmlBox.textContent = state.html;
    if (cssList) setListItems(cssList, state.cssResources);
    if (jsList) setListItems(jsList, state.jsResources);
    if (result) result.hidden = false;
  }

  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      hideInputError();
      const targetUrl = input ? input.value : '';
      const url = parseTargetUrl(targetUrl);
      if (!url) {
        showInputError('Enter a valid http(s) URL.');
        return;
      }
      fetchSourceView(url)
        .then((state) => {
          renderResult(state);
          showStatus('Source loaded.');
        })
        .catch((error) => {
          if (error instanceof SourceViewRequestError) {
            showStatus(error.message);
          } else {
            showStatus('The source could not be loaded.');
          }
        });
    });
  }

  if (clearButton) {
    clearButton.addEventListener('click', () => {
      if (input) input.value = '';
      hideInputError();
      showStatus('');
      if (result) result.hidden = true;
      if (htmlBox) htmlBox.textContent = '';
      if (cssList) setListItems(cssList, []);
      if (jsList) setListItems(jsList, []);
    });
  }
}

if (typeof document !== "undefined") {
  initSourceView(document);
}
