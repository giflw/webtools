import {
  VIDEO_ID_PATTERN,
  buildYouTubeWatchUrl,
} from "./lib/youtube.js";
import {
  PLAYLIST_ERRORS,
  derivePlaylistDraft,
} from "./lib/playlist-state.js";
import {
  fetchInstances,
  fetchTrendingVideos,
  formatInstanceLabel,
  buildEmbedUrl,
  searchVideos,
  selectDefaultInstance,
} from "./lib/invidious.js";
import { STATIC_INVIDIOUS_INSTANCES } from "./lib/invidious-instances.static.js";
import { buildShareMessage, buildShareTargets } from "./lib/share.js";
import { closeTabByKey, selectOrCreateTab } from "./lib/search-tabs.js";

const PLAYER_LOAD_TIMEOUT_MS = 5000;

const ICONS = {
  remove: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 4h10l-.8 8.5a1 1 0 0 1-1 .5H4.8a1 1 0 0 1-1-.5L3 4Z"/><path d="M6 4V2.5h4V4M2 4h12M6.5 7v4M9.5 7v4"/></svg>',
  search: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="7" cy="7" r="4"/><path d="m10 10 3 3"/></svg>',
  play: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M5 3.5 12.5 8 5 12.5z"/></svg>',
  stop: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="4" y="4" width="8" height="8" rx="1"/></svg>',
  add: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M8 3v10M3 8h10"/></svg>',
  close: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 4l8 8M12 4 4 12"/></svg>',
};

function setButtonContent(button, iconKey, label) {
  button.classList.add("has-icon");
  const icon = document.createElement("span");
  icon.className = "button-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML = ICONS[iconKey] || "";
  const text = document.createElement("span");
  text.className = "button-label";
  text.textContent = label;
  button.replaceChildren(icon, text);
}

const titleInput = document.querySelector("#playlist-title");
const titleError = document.querySelector("#playlist-title-error");
const entriesInput = document.querySelector("#playlist-entries");
const playlistCount = document.querySelector("#playlist-count");
const entriesError = document.querySelector("#playlist-entries-error");
const playlistForm = document.querySelector("#playlist-form");
const clearButton = document.querySelector("#clear-playlist");
const errorsSummary = document.querySelector("#playlist-errors");
const errorsList = document.querySelector("#playlist-errors-list");
const invalidSummary = document.querySelector("#invalid-entries");
const invalidList = document.querySelector("#invalid-entries-list");
const duplicateSummary = document.querySelector("#duplicate-entries");
const duplicateList = document.querySelector("#duplicate-entries-list");
const resultGuidance = document.querySelector("#result-guidance");
const resultContent = document.querySelector("#result-content");
const playlistUrlInput = document.querySelector("#playlist-url");
const copyButton = document.querySelector("#copy-playlist");
const openPlaylist = document.querySelector("#open-playlist");
const messageElement = document.querySelector("#message");
const messageText = document.querySelector("#message-text");
const copyMessageButton = document.querySelector("#copy-message");
const playlistStatus = document.querySelector("#playlist-status");
const shareControl = document.querySelector("#share-control");
const shareButton = document.querySelector("#share-button");
const shareMenu = document.querySelector("#share-menu");
const shareCopy = document.querySelector("#share-copy");
const shareWhatsapp = document.querySelector("#share-whatsapp");
const shareTelegram = document.querySelector("#share-telegram");
const shareEmail = document.querySelector("#share-email");
const videoTitles = new Map();
const videoSearchTerms = new Map();
const entryList = document.querySelector("#entry-list");
const inlinePlayback = { videoId: null, frame: null };
const autoCloseToggle = document.querySelector("#auto-close-toggle");
let autoCloseEnabled = true;

function syncAutoCloseToggle() {
  if (!autoCloseToggle) return;
  autoCloseToggle.setAttribute("aria-checked", String(autoCloseEnabled));
  autoCloseToggle.setAttribute("aria-pressed", String(autoCloseEnabled));
  autoCloseToggle.classList.toggle("is-on", autoCloseEnabled);
}

if (autoCloseToggle) {
  syncAutoCloseToggle();
  autoCloseToggle.addEventListener("click", () => {
    autoCloseEnabled = !autoCloseEnabled;
    syncAutoCloseToggle();
  });
}

function closeResultTab(query) {
  const outcome = closeTabByKey(
    embeddedState.searchTabs,
    embeddedState.activeTabIndex,
    query,
  );
  cancelResultsRequest();
  clearCurrentVideo();
  embeddedState.searchTabs = outcome.tabs;
  embeddedState.activeTabIndex = outcome.activeTabIndex;
  embeddedState.resultsStatus = outcome.tabs.length ? "ready" : "idle";
  embeddedState.resultsError = null;
  renderResults();
}

function jumpToResults() {
  const target = document.querySelector("#embedded-panel") || resultsList;
  if (target && typeof target.scrollIntoView === "function") {
    target.scrollIntoView({ block: "start", behavior: "smooth" });
  }
  if (resultsList && typeof resultsList.focus === "function") {
    // Keep focus on the button that triggered search when possible; scroll only.
  }
}

function openEntrySearch(term) {
  const outcome = selectOrCreateTab(embeddedState.searchTabs, term);
  embeddedState.searchTabs = outcome.tabs;
  embeddedState.activeTabIndex = outcome.activeTabIndex;
  embeddedState.browseMode = "search";
  const tab = embeddedState.searchTabs[outcome.activeTabIndex];
  if (!embeddedState.selectedHost) {
    tab.resultsStatus = "error";
    tab.resultsError = "Select an Invidious instance first.";
    embeddedState.resultsStatus = "error";
    renderResults();
    jumpToResults();
    return;
  }
  if (outcome.created) {
    void runBrowse("search", outcome.query, tab);
  } else {
    renderResults();
  }
  jumpToResults();
}

const embeddedPanel = document.querySelector("#embedded-panel");
const hostSelect = document.querySelector("#invidious-host");
const instancesStatus = document.querySelector("#instances-status");
const instancesError = document.querySelector("#instances-error");
const instancesErrorText = document.querySelector("#instances-error-text");
const retryInstancesButton = document.querySelector("#retry-instances");
const trendingButton = document.querySelector("#trending-button");
const resultsStatus = document.querySelector("#results-status");
const resultsList = document.querySelector("#video-results");
const retryResultsButton = document.querySelector("#retry-results");

const playlistState = {
  title: "",
  entriesText: "",
  embeddedIds: [],
};

let draft = derivePlaylistDraft({ ...playlistState, hasAttemptedGenerate: true });

const embeddedState = {
  open: true,
  instancesStatus: "idle",
  instancesError: null,
  instances: Array.isArray(STATIC_INVIDIOUS_INSTANCES) ? [...STATIC_INVIDIOUS_INSTANCES] : [],
  instancesSource: "static",
  selectedHost: null,
  searchQuery: "",
  browseMode: "idle",
  resultsStatus: "idle",
  resultsError: null,
  results: [],
  currentVideo: null,
  playerStatus: "idle",
  searchTabs: [], // [{query, results, resultsStatus, resultsError}, ...]
  activeTabIndex: -1,
};

let instancesRequestId = 0;
let resultsRequestId = 0;
let resultsController = null;
let playerTimer = null;
let termSyncTimer = null;
let termSearchGeneration = 0;
let lastSyncedTermsSignature = "[]";
const TERM_SYNC_DEBOUNCE_MS = 500;

function renderTextList(listElement, containerElement, items, formatItem) {
  listElement.replaceChildren();
  for (const item of items) {
    const li = document.createElement("li");
    li.textContent = formatItem(item);
    listElement.append(li);
  }
  containerElement.hidden = items.length === 0;
}

function renderPlaylist() {
  draft = derivePlaylistDraft({
    title: playlistState.title,
    entriesText: playlistState.entriesText,
    hasAttemptedGenerate: true,
    embeddedIds: playlistState.embeddedIds,
  });

  renderTextList(
    invalidList,
    invalidSummary,
    draft.invalidEntries,
    (entry) => `${entry.raw} — ${entry.reason}`,
  );
  renderTextList(
    duplicateList,
    duplicateSummary,
    draft.duplicateEntries,
    (entry) => `${entry.raw} — ${entry.reason}`,
  );

  const playlistSize = draft.validVideoIds.length;
  playlistCount.textContent = `Playlist size: ${playlistSize} ${
    playlistSize === 1 ? "video" : "videos"
  }`;

  const hasInput =
    playlistState.title.trim() !== "" || playlistState.entriesText.trim() !== "";
  const showBlockingErrors = hasInput && draft.validationErrors.length > 0;
  errorsList.replaceChildren();
  if (showBlockingErrors) {
    for (const message of draft.validationErrors) {
      const li = document.createElement("li");
      li.textContent = message;
      errorsList.append(li);
    }
  }
  errorsSummary.hidden = !showBlockingErrors;

  const titleInvalid =
    showBlockingErrors &&
    draft.validationErrors.includes(PLAYLIST_ERRORS.TITLE_REQUIRED);
  const entryErrorMessages = showBlockingErrors
    ? draft.validationErrors.filter(
        (message) =>
          message === PLAYLIST_ERRORS.NO_VALID_VIDEOS ||
          message === PLAYLIST_ERRORS.URL_TOO_LONG,
      )
    : [];
  const entriesInvalid = entryErrorMessages.length > 0;

  titleInput.setAttribute("aria-invalid", String(titleInvalid));
  titleError.textContent = titleInvalid ? PLAYLIST_ERRORS.TITLE_REQUIRED : "";
  titleError.hidden = !titleInvalid;

  entriesInput.setAttribute("aria-invalid", String(entriesInvalid));
  entriesError.textContent = entryErrorMessages.join(" ");
  entriesError.hidden = !entriesInvalid;

  if (draft.playlistUrl) {
    resultContent.hidden = false;
    resultGuidance.hidden = true;
    playlistUrlInput.value = draft.playlistUrl;
    copyButton.hidden = false;
    openPlaylist.href = draft.playlistUrl;
    openPlaylist.hidden = false;
  } else {
    resultContent.hidden = true;
    resultGuidance.hidden = false;
    resultGuidance.textContent = showBlockingErrors
      ? "No playlist link yet. Fix the issues above and try again."
      : "Enter a title and at least one video to generate a playlist link.";
    playlistUrlInput.value = "";
    copyButton.hidden = true;
    openPlaylist.hidden = true;
    openPlaylist.removeAttribute("href");
  }
  renderEntryList();
  updateMessage();
}

function updateMessage() {
  if (!messageElement || !messageText) return;
  const link = draft.playlistUrl || playlistUrlInput.value;
  const message = buildShareMessage(draft.validVideoIds, videoTitles, link);
  messageText.textContent = message;
  if (message) {
    messageElement.hidden = false;
  } else {
    messageElement.hidden = true;
  }
  if (shareControl) shareControl.hidden = !message;
  if (message && shareWhatsapp && shareTelegram && shareEmail) {
    const targets = buildShareTargets(message, playlistState.title || "YouTube Playlist");
    shareWhatsapp.setAttribute("href", targets.whatsapp);
    shareTelegram.setAttribute("href", targets.telegram);
    shareEmail.setAttribute("href", targets.email);
  }
  if (!message) setShareOpen(false);
}

function setShareOpen(open) {
  if (!shareButton || !shareMenu) return;
  shareButton.setAttribute("aria-expanded", String(open));
  shareMenu.hidden = !open;
}

if (shareButton) {
  shareButton.addEventListener("click", () => {
    const isOpen = shareButton.getAttribute("aria-expanded") === "true";
    setShareOpen(!isOpen);
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && shareMenu && !shareMenu.hidden) {
    setShareOpen(false);
    shareButton?.focus();
  }
});

document.addEventListener("click", (event) => {
  if (shareMenu && !shareMenu.hidden && shareControl && !shareControl.contains(event.target)) {
    setShareOpen(false);
  }
});

if (shareCopy) {
  shareCopy.addEventListener("click", async () => {
    setShareOpen(false);
    const message = messageText?.textContent;
    if (!message) return;
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
        throw new Error("Clipboard API unavailable");
      }
      await navigator.clipboard.writeText(message);
      playlistStatus.textContent = "Message copied.";
    } catch {
      let copied = false;
      try {
        const textarea = document.createElement("textarea");
        textarea.value = message;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        try {
          copied = Boolean(document.execCommand && document.execCommand("copy"));
        } finally {
          textarea.remove();
        }
      } catch {
        copied = false;
      }
      playlistStatus.textContent = copied
        ? "Message copied."
        : "Could not copy automatically; select and copy the message manually.";
    }
    shareButton?.focus();
  });
}

for (const link of [shareWhatsapp, shareTelegram, shareEmail]) {
  link?.addEventListener("click", () => setShareOpen(false));
}

titleInput.addEventListener("input", () => {
  playlistState.title = titleInput.value;
  renderPlaylist();
});

entriesInput.addEventListener("input", () => {
  playlistState.entriesText = entriesInput.value;
  renderPlaylist();
  syncTermsFromEntries();
});

playlistForm.addEventListener("submit", (event) => {
  event.preventDefault();
  playlistState.title = titleInput.value;
  playlistState.entriesText = entriesInput.value;
  renderPlaylist();
});

clearButton.addEventListener("click", () => {
  titleInput.value = "";
  entriesInput.value = "";
  playlistState.title = "";
  playlistState.entriesText = "";
  playlistState.embeddedIds = [];
  playlistStatus.textContent = "";
  stopInlinePlayback();
  videoTitles.clear();
  renderPlaylist();
  syncTermsFromEntries();
  titleInput.focus();
});

copyButton.addEventListener("click", async () => {
  const url = draft.playlistUrl;
  if (!url) return;

  try {
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
      throw new Error("Clipboard API unavailable");
    }
    await navigator.clipboard.writeText(url);
    playlistStatus.textContent = "Playlist link copied.";
  } catch {
    let copied = false;
    try {
      playlistUrlInput.focus();
      playlistUrlInput.select();
      copied = Boolean(document.execCommand && document.execCommand("copy"));
    } catch {
      copied = false;
    }
    playlistStatus.textContent = copied
      ? "Playlist link copied."
      : "Could not copy automatically; select and copy the link manually.";
  }
});

copyMessageButton.addEventListener("click", async () => {
  if (!messageText || !messageText.textContent) return;
  const message = messageText.textContent;
  try {
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
      throw new Error("Clipboard API unavailable");
    }
    await navigator.clipboard.writeText(message);
    playlistStatus.textContent = "Message copied.";
  } catch {
    let copied = false;
    try {
      const textarea = document.createElement("textarea");
      textarea.value = message;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        copied = Boolean(document.execCommand && document.execCommand("copy"));
      } finally {
        textarea.remove();
      }
    } catch {
      copied = false;
    }
    playlistStatus.textContent = copied
      ? "Message copied."
      : "Could not copy automatically; select and copy the message manually.";
  }
});

function setHostPlaceholder(text) {
  const option = document.createElement("option");
  option.value = "";
  option.textContent = text;
  hostSelect.replaceChildren(option);
}

function updateBrowseButtons() {
  const hasHost =
    Boolean(embeddedState.selectedHost) && embeddedState.instancesStatus === "ready";
  const busy = embeddedState.resultsStatus === "loading";
  trendingButton.disabled = !hasHost || busy;
}

function renderInstances() {
  if (embeddedState.instancesStatus === "idle") {
    hostSelect.disabled = true;
    setHostPlaceholder("Select an instance");
    instancesStatus.textContent = "";
    instancesError.hidden = true;
  } else if (embeddedState.instancesStatus === "loading") {
    hostSelect.disabled = true;
    setHostPlaceholder("Loading instances…");
    instancesStatus.textContent = "Loading Invidious instances…";
    instancesError.hidden = true;
  } else if (embeddedState.instancesStatus === "error") {
    hostSelect.disabled = true;
    setHostPlaceholder("No instances available");
    instancesStatus.textContent = "";
    instancesErrorText.textContent =
      embeddedState.instancesError ||
      "Could not load the public Invidious instances list.";
    instancesError.hidden = false;
  } else {
    hostSelect.replaceChildren();
    for (const instance of embeddedState.instances) {
      const option = document.createElement("option");
      option.value = instance.uri;
      option.textContent = formatInstanceLabel(instance);
      hostSelect.append(option);
    }
    if (embeddedState.selectedHost) {
      hostSelect.value = embeddedState.selectedHost;
    }
    hostSelect.disabled = embeddedState.instances.length === 0;
    const count = embeddedState.instances.length;
    const fromStatic = embeddedState.instancesSource !== "dynamic";
    instancesStatus.textContent = fromStatic
      ? `Using ${count} built-in ${count === 1 ? "instance" : "instances"}.`
      : `Loaded ${count} public ${count === 1 ? "instance" : "instances"}.`;
    if (embeddedState.instancesError) {
      instancesErrorText.textContent = embeddedState.instancesError;
      instancesError.hidden = false;
    } else if (fromStatic) {
      instancesErrorText.textContent = "Could not refresh the public Invidious instances list. Using the built-in list.";
      instancesError.hidden = false;
    } else {
      instancesError.hidden = true;
    }
  }
  updateBrowseButtons();
}

function ensureInstances() {
  if (!Array.isArray(embeddedState.instances) || embeddedState.instances.length === 0) {
    embeddedState.instances = Array.isArray(STATIC_INVIDIOUS_INSTANCES) ? [...STATIC_INVIDIOUS_INSTANCES] : [];
    embeddedState.instancesSource = "static";
  }
  if (!embeddedState.selectedHost && embeddedState.instances.length > 0) {
    const defaultInstance = selectDefaultInstance(embeddedState.instances);
    embeddedState.selectedHost = defaultInstance ? defaultInstance.uri : null;
  }
}

async function loadInstances() {
  const requestId = ++instancesRequestId;
  ensureInstances();
  embeddedState.instancesStatus = embeddedState.instances.length > 0 ? "ready" : "loading";
  embeddedState.instancesError = null;
  renderInstances();

  try {
    const instances = await fetchInstances();
    if (requestId !== instancesRequestId) return;

    embeddedState.instances = instances;
    embeddedState.instancesStatus = "ready";
    embeddedState.instancesError = null;
    embeddedState.instancesSource = "dynamic";

    const currentIsPresent = instances.some(
      (instance) => instance.uri === embeddedState.selectedHost,
    );
    if (!currentIsPresent) {
      const defaultInstance = selectDefaultInstance(instances);
      embeddedState.selectedHost = defaultInstance ? defaultInstance.uri : null;
    }
    renderInstances();
    syncTermsFromEntries();
  } catch {
    if (requestId !== instancesRequestId) return;
    ensureInstances();
    if (embeddedState.instances.length > 0) {
      embeddedState.instancesStatus = "ready";
      embeddedState.instancesError = null;
      embeddedState.instancesSource = "static";
      renderInstances();
      // Keep a subtle status; selector remains usable with static fallback.
      const count = embeddedState.instances.length;
      instancesStatus.textContent = `Using ${count} built-in ${count === 1 ? "instance" : "instances"}. Could not refresh the public list.`;
      syncTermsFromEntries();
      return;
    }
    embeddedState.instances = [];
    embeddedState.instancesStatus = "error";
    embeddedState.instancesError =
      "Could not load the public Invidious instances list. Check your connection and try again.";
    embeddedState.selectedHost = null;
    renderInstances();
    syncTermsFromEntries();
  }
}

function clearPlayerTimer() {
  if (playerTimer !== null) {
    clearTimeout(playerTimer);
    playerTimer = null;
  }
}

function clearCurrentVideo() {
  clearPlayerTimer();
  embeddedState.currentVideo = null;
  embeddedState.playerStatus = "idle";
}

function updateInlinePlayerStatus(wrap, result, status) {
  if (!wrap) return;
  const message = wrap.querySelector(".result-inline-status");
  const fallback = wrap.querySelector(".result-inline-fallback");
  const texts = {
    loading: "Loading video in the embedded player…",
    ready: "The player frame finished loading. If the video does not play, try another Invidious instance or open the video on YouTube.",
    warning: "The embedded player may not have loaded. Try another Invidious instance or open the video on YouTube.",
  };
  if (message) message.textContent = texts[status] || "";
  if (fallback) {
    fallback.hidden = status !== "warning";
    fallback.setAttribute("href", `https://www.youtube.com/watch?v=${result.videoId}`);
  }
}

function renderInlinePlayer(result) {
  const wrap = document.createElement("div");
  wrap.className = "result-inline-player";
  const host = embeddedState.selectedHost;
  const embedUrl = host ? buildEmbedUrl(host, result.videoId) : null;
  if (embedUrl) {
    const iframe = document.createElement("iframe");
    iframe.className = "result-inline-frame";
    iframe.title = "Embedded Invidious player";
    iframe.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen");
    iframe.setAttribute("allowfullscreen", "");
    iframe.setAttribute("src", `${embedUrl}?autoplay=1`);
    iframe.addEventListener("load", () => {
      clearPlayerTimer();
      if (embeddedState.playerStatus === "loading") {
        embeddedState.playerStatus = "ready";
        updateInlinePlayerStatus(wrap, result, "ready");
      }
    });
    iframe.addEventListener("error", () => {
      clearPlayerTimer();
      embeddedState.playerStatus = "warning";
      updateInlinePlayerStatus(wrap, result, "warning");
    });
    wrap.append(iframe);
  }
  const status = document.createElement("p");
  status.className = "result-inline-status";
  const fallback = document.createElement("a");
  fallback.className = "result-inline-fallback button secondary";
  fallback.target = "_blank";
  fallback.rel = "noopener noreferrer";
  fallback.textContent = "Open current video on YouTube";
  wrap.append(status, fallback);
  updateInlinePlayerStatus(wrap, result, embeddedState.playerStatus);
  return wrap;
}

function stopInlinePlayback() {
  if (inlinePlayback.frame) inlinePlayback.frame.removeAttribute("src");
  inlinePlayback.videoId = null;
  inlinePlayback.frame = null;
}

function playEntryVideo(videoId) {
  if (!VIDEO_ID_PATTERN.test(videoId)) return;
  if (inlinePlayback.videoId === videoId) {
    stopInlinePlayback();
    renderEntryList();
    return;
  }
  stopInlinePlayback();
  inlinePlayback.videoId = videoId;
  inlinePlayback.frame = document.createElement("iframe");
  inlinePlayback.frame.className = "entry-player-frame";
  inlinePlayback.frame.title = "Playlist entry player";
  inlinePlayback.frame.setAttribute("allow", "autoplay; encrypted-media; picture-in-picture");
  inlinePlayback.frame.setAttribute("allowfullscreen", "");
  inlinePlayback.frame.src = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
  renderEntryList();
}

function removeEntryRaw(raw) {
  const lines = entriesInput.value.split("\n");
  const target = String(raw).trim();
  const index = lines.findIndex((line) => line.trim() === target);
  if (index === -1) return;
  lines.splice(index, 1);
  entriesInput.value = lines.filter((line, i, arr) => !(line.trim() === "" && i === arr.length - 1 && arr.length > 1)).join("\n");
  playlistState.entriesText = entriesInput.value;
  if (inlinePlayback.videoId) stopInlinePlayback();
  renderPlaylist();
  syncTermsFromEntries();
}

function renderEntryList() {
  if (!entryList) return;
  entryList.replaceChildren();
  const validEntries = (draft?.entries || []).filter(
    (entry) => entry.status === "valid" && VIDEO_ID_PATTERN.test(entry.videoId),
  );
  for (const entry of validEntries) {
    const li = document.createElement("li");
    li.className = "entry-item";
    const label = videoTitles.get(entry.videoId) || entry.raw;
    const isPlaying = inlinePlayback.videoId === entry.videoId;

    const row = document.createElement("div");
    row.className = "entry-row";

    const thumb = document.createElement("img");
    thumb.className = "entry-thumb";
    thumb.src = `https://i.ytimg.com/vi/${entry.videoId}/mqdefault.jpg`;
    thumb.alt = "";
    thumb.width = 120;
    thumb.height = 68;
    thumb.loading = "lazy";
    thumb.referrerPolicy = "no-referrer";
    row.append(thumb);

    const name = document.createElement("span");
    name.className = "entry-item-label";
    name.textContent = label;
    row.append(name);

    const actions = document.createElement("div");
    actions.className = "entry-actions";

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "button secondary entry-remove-button";
    setButtonContent(removeButton, "remove", "Remove");
    removeButton.setAttribute("aria-label", `Remove ${label} from playlist`);
    removeButton.title = "Remove";
    removeButton.addEventListener("click", () => removeEntryRaw(entry.raw));
    actions.append(removeButton);

    const searchTerm = videoSearchTerms.get(entry.videoId) || entry.raw;
    const searchButton = document.createElement("button");
    searchButton.type = "button";
    searchButton.className = "button secondary entry-search-button";
    setButtonContent(searchButton, "search", "Search");
    searchButton.setAttribute("aria-label", `Search ${searchTerm} in Invidious`);
    searchButton.title = "Search";
    searchButton.addEventListener("click", () => openEntrySearch(searchTerm));
    actions.append(searchButton);

    const playButton = document.createElement("button");
    playButton.type = "button";
    playButton.className = "button primary entry-play-button";
    setButtonContent(playButton, isPlaying ? "stop" : "play", isPlaying ? "Stop" : "Play");
    playButton.setAttribute("aria-label", `${isPlaying ? "Stop" : "Play"} ${label}`);
    playButton.title = isPlaying ? "Stop" : "Play";
    playButton.addEventListener("click", () => playEntryVideo(entry.videoId));
    actions.append(playButton);

    row.append(actions);
    li.append(row);

    if (isPlaying && inlinePlayback.frame) {
      const slot = document.createElement("div");
      slot.className = "entry-player-slot";
      slot.append(inlinePlayback.frame);
      li.append(slot);
    }

    entryList.append(li);
  }
}

function updateResultSelection() {
  for (const button of resultsList.querySelectorAll(".result-button")) {
    const isCurrent =
      embeddedState.currentVideo?.videoId === button.dataset.videoId;
    button.setAttribute("aria-pressed", String(isCurrent));
    button.classList.toggle("is-current", isCurrent);
  }
}

function renderResults() {
  resultsList.replaceChildren();
  retryResultsButton.hidden = true;
  resultsStatus.classList.remove("is-error");
  resultsList.setAttribute(
    "aria-busy",
    embeddedState.resultsStatus === "loading" ? "true" : "false",
  );

  // If we have tabs, render tab bar
  if (embeddedState.searchTabs.length > 0) {
    if (embeddedState.activeTabIndex < 0 || embeddedState.activeTabIndex >= embeddedState.searchTabs.length) {
      embeddedState.activeTabIndex = 0;
    }
    const tabsContainer = document.createElement("div");
    tabsContainer.className = "search-tabs";
    tabsContainer.setAttribute("role", "tablist");
    tabsContainer.setAttribute("aria-label", "Search result tabs");

    embeddedState.searchTabs.forEach((tab, index) => {
      const wrapper = document.createElement("div");
      wrapper.className = "search-tab";

      const tabButton = document.createElement("button");
      tabButton.setAttribute("role", "tab");
      tabButton.setAttribute("aria-selected", String(embeddedState.activeTabIndex === index));
      tabButton.textContent = tab.query;
      tabButton.addEventListener("click", () => {
        embeddedState.activeTabIndex = index;
        renderResults();
      });
      wrapper.append(tabButton);

      const closeButton = document.createElement("button");
      closeButton.type = "button";
      closeButton.className = "tab-close-button";
      setButtonContent(closeButton, "close", "Close");
      closeButton.setAttribute("aria-label", `Close ${tab.query} tab`);
      closeButton.title = "Close tab";
      closeButton.addEventListener("click", (event) => {
        event.stopPropagation();
        closeResultTab(tab.query);
      });
      wrapper.append(closeButton);
      tabsContainer.append(wrapper);
    });

    resultsList.append(tabsContainer);
  }

  // Determine which results to show
  let resultsToShow = [];
  let statusToShow = "idle";
  let errorToShow = null;
  let activeTab = null;

  if (embeddedState.activeTabIndex >= 0 && embeddedState.searchTabs[embeddedState.activeTabIndex]) {
    activeTab = embeddedState.searchTabs[embeddedState.activeTabIndex];
    resultsToShow = activeTab.results || [];
    statusToShow = activeTab.resultsStatus || "idle";
    errorToShow = activeTab.resultsError || null;
    const tabHeader = document.createElement("h4");
    tabHeader.textContent = `Results for: ${activeTab.query}`;
    resultsList.append(tabHeader);
  } else {
    resultsToShow = embeddedState.results;
    statusToShow = embeddedState.resultsStatus;
    errorToShow = embeddedState.resultsError;
  }

  // Show status message
  if (statusToShow === "idle") {
    if (embeddedState.searchTabs.length === 0) {
      resultsStatus.textContent =
        "Search for videos or browse trending using the selected Invidious instance.";
    } else {
      resultsStatus.textContent = "";
    }
    updateBrowseButtons();
    return;
  }

  if (statusToShow === "loading") {
    resultsStatus.textContent =
      embeddedState.browseMode === "trending"
        ? "Loading trending videos…"
        : "Searching…";
    updateBrowseButtons();
    return;
  }

  if (statusToShow === "empty") {
    resultsStatus.textContent = "No videos found.";
    updateBrowseButtons();
    return;
  }

  if (statusToShow === "error") {
    resultsStatus.textContent =
      errorToShow || "Could not load videos from this Invidious instance.";
    resultsStatus.classList.add("is-error");
    if (activeTab) {
      retryResultsButton.textContent = "Retry";
      retryResultsButton.hidden = false;
      retryResultsButton.onclick = () => retryTab(activeTab);
    } else {
      retryResultsButton.textContent =
        embeddedState.browseMode === "trending" ? "Retry trending" : "Retry search";
      retryResultsButton.hidden = false;
    }
    updateBrowseButtons();
    return;
  }

  const count = resultsToShow.length;
  resultsStatus.textContent = `Loaded ${count} ${count === 1 ? "video" : "videos"}.`;

  for (const result of resultsToShow) {
    const li = document.createElement("li");
    li.className = "video-result";

    const row = document.createElement("div");
    row.className = "result-row";

    const button = document.createElement("button");
    button.type = "button";
    button.className = "result-button";
    button.dataset.videoId = result.videoId;
    const isCurrent = embeddedState.currentVideo?.videoId === result.videoId;
    button.setAttribute("aria-pressed", String(isCurrent));
    if (isCurrent) {
      button.classList.add("is-current");
      li.classList.add("is-current");
    }

    if (result.thumbnail) {
      const img = document.createElement("img");
      img.className = "result-thumb";
      img.src = result.thumbnail;
      img.alt = "";
      img.width = 160;
      img.height = 90;
      img.loading = "lazy";
      img.referrerPolicy = "no-referrer";
      button.append(img);
    } else {
      const placeholder = document.createElement("span");
      placeholder.className = "result-thumb result-thumb-placeholder";
      placeholder.setAttribute("aria-hidden", "true");
      button.append(placeholder);
    }

    const text = document.createElement("span");
    text.className = "result-text";
    const title = document.createElement("span");
    title.className = "result-title";
    title.textContent = result.title;
    text.append(title);
    if (result.author) {
      const author = document.createElement("span");
      author.className = "result-author";
      author.textContent = result.author;
      text.append(author);
    }
    button.append(text);

    button.addEventListener("click", () => selectVideo(result));
    row.append(button);

    // Add "+" button integrated into the result row
    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.className = "result-add-button icon-only-tooltip";
    setButtonContent(addButton, "add", "Add");
    addButton.setAttribute("aria-label", `Add ${result.videoId} to playlist`);
    addButton.title = "Add to playlist";
    const isAlreadyInPlaylist = embeddedState.embeddedIds?.includes(result.videoId) ||
      (draft && draft.entries.some((entry) => entry.videoId === result.videoId));
    addButton.disabled = isAlreadyInPlaylist;
    addButton.addEventListener("click", (e) => {
      e.stopPropagation();
      addVideoToPlaylist(result, activeTab ? activeTab.query : null);
    });
    row.append(addButton);
    li.append(row);
    if (isCurrent) li.append(renderInlinePlayer(result));

    resultsList.append(li);
  }
  updateBrowseButtons();
}

function retryTab(tab) {
  const host = embeddedState.selectedHost;
  if (!host) return;
  if (resultsController) resultsController.abort();
  const controller = new AbortController();
  resultsController = controller;
  const requestId = ++resultsRequestId;

  tab.results = [];
  tab.resultsStatus = "loading";
  tab.resultsError = null;
  renderResults();

  (async () => {
    try {
      const results = await searchVideos(host, tab.query, { signal: controller.signal });
      if (requestId !== resultsRequestId || controller.signal.aborted) return;
      resultsController = null;
      tab.results = results;
      tab.resultsStatus = results.length === 0 ? "empty" : "ready";
      tab.resultsError = null;
    } catch (error) {
      if (
        requestId !== resultsRequestId ||
        controller.signal.aborted ||
        error?.code === "aborted"
      ) {
        return;
      }
      resultsController = null;
      tab.results = [];
      tab.resultsStatus = "error";
      tab.resultsError = "Could not load videos from this Invidious instance.";
    }
    renderResults();
  })();
}

function selectVideo(result) {
  const host = embeddedState.selectedHost;
  if (!host || !result || !VIDEO_ID_PATTERN.test(result.videoId)) return;

  const embedUrl = buildEmbedUrl(host, result.videoId);
  if (!embedUrl) return;

  embeddedState.currentVideo = {
    videoId: result.videoId,
    title: result.title,
    author: result.author,
    thumbnail: result.thumbnail ?? null,
  };

  clearPlayerTimer();
  embeddedState.playerStatus = "loading";
  updateResultSelection();
  renderResults();

  playerTimer = setTimeout(() => {
    playerTimer = null;
    if (
      embeddedState.currentVideo?.videoId === result.videoId &&
      embeddedState.playerStatus === "loading"
    ) {
      embeddedState.playerStatus = "warning";
      updateInlinePlayerStatus(resultsList.querySelector(".result-inline-player"), result, "warning");
    }
  }, PLAYER_LOAD_TIMEOUT_MS);
}

function cancelResultsRequest() {
  resultsRequestId += 1;
  if (resultsController) {
    resultsController.abort();
    resultsController = null;
  }
}

function pickNextInstance(excludeHost) {
  const instances = Array.isArray(embeddedState.instances) ? embeddedState.instances : [];
  if (instances.length < 2) return null;
  const idx = instances.findIndex((i) => i.uri === excludeHost);
  for (let step = 1; step <= instances.length; step++) {
    const candidate = instances[(Math.max(idx, 0) + step) % instances.length];
    if (candidate?.uri && candidate.uri !== excludeHost) return candidate;
  }
  return null;
}

async function runBrowse(mode, query = "", tab = null, triedHosts = [], autoSwitch = false) {
  const host = embeddedState.selectedHost;
  if (!host) return;

  const controller = new AbortController();
  resultsController = controller;
  const requestId = ++resultsRequestId;

  // If searching for a specific tab, use that tab's state
  const targetState = tab || embeddedState;
  if (tab) {
    tab.results = [];
    tab.resultsStatus = "loading";
    tab.resultsError = null;
  } else {
    if (mode === "trending") {
      embeddedState.searchTabs = [];
      embeddedState.activeTabIndex = -1;
    }
    embeddedState.browseMode = mode;
    if (mode === "search") embeddedState.searchQuery = query;
    embeddedState.results = [];
    embeddedState.resultsStatus = "loading";
    embeddedState.resultsError = null;
  }
  renderResults();

  try {
    const results =
      mode === "search"
        ? await searchVideos(host, query, { signal: controller.signal })
        : await fetchTrendingVideos(host, { signal: controller.signal });

    if (requestId !== resultsRequestId || controller.signal.aborted) return;

    if (tab) {
      tab.results = results;
      tab.resultsStatus = results.length === 0 ? "empty" : "ready";
      tab.resultsError = null;
    } else {
      embeddedState.results = results;
      embeddedState.resultsStatus = results.length === 0 ? "empty" : "ready";
      embeddedState.resultsError = null;
    }
  } catch (error) {
    if (
      requestId !== resultsRequestId ||
      controller.signal.aborted ||
      error?.code === "aborted"
    ) {
      return;
    }
    const nextTried = [...new Set([...(triedHosts || []), host])];
    const next = pickNextInstance(host);
    const alreadyTriedNext = !next || nextTried.includes(next.uri);
    if (autoSwitch && next && !alreadyTriedNext) {
      embeddedState.selectedHost = next.uri;
      if (hostSelect) hostSelect.value = next.uri;
      renderInstances();
      resultsStatus.textContent = "Instance unavailable. Switching to another instance…";
      resultsStatus.classList.remove("is-error");
      await runBrowse(mode, query, tab, nextTried, true);
      return;
    }
    if (tab) {
      tab.results = [];
      tab.resultsStatus = "error";
      tab.resultsError = "Could not load videos from this Invidious instance.";
    } else {
      embeddedState.results = [];
      embeddedState.resultsStatus = "error";
      embeddedState.resultsError =
        "Could not load videos from this Invidious instance.";
      clearCurrentVideo();
    }
  }

  renderResults();
}

function derivedSearchTerms() {
  return (draft?.invalidEntries || [])
    .map((entry) => (typeof entry.raw === "string" ? entry.raw.trim() : ""))
    .filter(Boolean);
}

function syncTermsFromEntries() {
  const terms = derivedSearchTerms();
  const signature = JSON.stringify(terms);
  if (signature === lastSyncedTermsSignature) {
    updateMessage();
    return;
  }
  lastSyncedTermsSignature = signature;
  if (termSyncTimer !== null) clearTimeout(termSyncTimer);
  updateMessage();
  termSyncTimer = setTimeout(() => {
    termSyncTimer = null;
    void runTermSearches(terms);
  }, TERM_SYNC_DEBOUNCE_MS);
}

async function runTermSearches(terms) {
  const generation = ++termSearchGeneration;

  if (terms.length === 0) {
    embeddedState.searchTabs = [];
    embeddedState.activeTabIndex = -1;
    if (embeddedState.browseMode === "trending") {
      renderResults();
      return;
    }
    cancelResultsRequest();
    embeddedState.browseMode = "search";
    embeddedState.resultsStatus = "idle";
    embeddedState.resultsError = null;
    renderResults();
    return;
  }

  cancelResultsRequest();
  embeddedState.browseMode = "search";

  embeddedState.searchTabs = terms.map((query) => ({
    query,
    results: [],
    resultsStatus: "loading",
    resultsError: null,
  }));
  embeddedState.activeTabIndex = 0;
  embeddedState.resultsStatus = "loading";
  embeddedState.resultsError = null;
  renderResults();

  if (!embeddedState.selectedHost) {
    if (
      embeddedState.instancesStatus === "idle" ||
      embeddedState.instancesStatus === "loading"
    ) {
      return;
    }
    for (const tab of embeddedState.searchTabs) {
      tab.resultsStatus = "error";
      tab.resultsError = "Select an Invidious instance first.";
    }
    embeddedState.resultsStatus = "error";
    renderResults();
    return;
  }

  for (const tab of embeddedState.searchTabs) {
    if (generation !== termSearchGeneration) return;
    await runBrowse("search", tab.query, tab, [], true);
    if (generation !== termSearchGeneration) return;
    tab.resultsStatus = tab.resultsStatus || "empty";
  }

  if (generation !== termSearchGeneration) return;
  embeddedState.resultsStatus = embeddedState.searchTabs.some(
    (tab) => tab.resultsStatus === "loading",
  )
    ? "loading"
    : "ready";
  updateBrowseButtons();
}

hostSelect.addEventListener("change", () => {
  const nextHost = hostSelect.value;
  if (!nextHost || nextHost === embeddedState.selectedHost) return;

  embeddedState.selectedHost = nextHost;
  cancelResultsRequest();
  clearCurrentVideo();
  embeddedState.results = [];
  embeddedState.resultsStatus = "idle";
  embeddedState.resultsError = null;
  embeddedState.browseMode = "idle";
  embeddedState.searchTabs = [];
  embeddedState.activeTabIndex = -1;
  renderResults();
  updateBrowseButtons();
  void runTermSearches(derivedSearchTerms());
});

retryInstancesButton.addEventListener("click", () => {
  loadInstances();
});

trendingButton.addEventListener("click", () => {
  if (!embeddedState.selectedHost) return;
  embeddedState.searchTabs = [];
  embeddedState.activeTabIndex = -1;
  runBrowse("trending");
});

retryResultsButton.addEventListener("click", () => {
  if (embeddedState.browseMode === "trending") {
    runBrowse("trending");
  } else {
    // Retry all active search tabs
    embeddedState.searchTabs.forEach((tab) => {
      runBrowse("search", tab.query);
    });
  }
});

function addVideoToPlaylist(video, tabQuery = null) {
  if (!video || !VIDEO_ID_PATTERN.test(video.videoId)) {
    showNotification("Select a video first.");
    return;
  }

  playlistState.title = titleInput.value;
  playlistState.entriesText = entriesInput.value;
  draft = derivePlaylistDraft({
    title: playlistState.title,
    entriesText: playlistState.entriesText,
    hasAttemptedGenerate: true,
    embeddedIds: playlistState.embeddedIds,
  });

  if (draft.entries.some((entry) => entry.videoId === video.videoId)) {
    showNotification("That video is already in the playlist.");
    return;
  }

  const watchUrl = buildYouTubeWatchUrl(video.videoId);
  if (!watchUrl) {
    showNotification("Select a video first.");
    return;
  }

  if (typeof video.title === "string" && video.title.trim()) {
    videoTitles.set(video.videoId, video.title.trim());
  }
  if (tabQuery) {
    videoSearchTerms.set(video.videoId, tabQuery);
  }

  const termToReplace = typeof tabQuery === "string" ? tabQuery.trim() : "";
  const currentLines = playlistState.entriesText.split(/\r?\n/);
  let replaced = false;
  if (termToReplace) {
    const nextLines = currentLines.map((line) => {
      if (!replaced && line.trim() === termToReplace) {
        replaced = true;
        return watchUrl;
      }
      return line;
    });
    if (replaced) playlistState.entriesText = nextLines.join("\n");
  }
  if (!replaced) {
    const currentText = playlistState.entriesText.trimEnd();
    playlistState.entriesText = currentText ? `${currentText}\n${watchUrl}` : watchUrl;
  }
  if (!playlistState.embeddedIds.includes(video.videoId)) {
    playlistState.embeddedIds.push(video.videoId);
  }
  playlistState.hasAttemptedGenerate = true;
  entriesInput.value = playlistState.entriesText;
  renderPlaylist();
  if (autoCloseEnabled && tabQuery) closeResultTab(tabQuery);
  showNotification(`"${video.title}" added to playlist.`);
}

function showNotification(message) {
  const notification = document.getElementById("playlist-notification");
  if (!notification) return;
  notification.textContent = message;
  notification.hidden = false;
  notification.classList.remove("notification-hidden");
  clearTimeout(notification._hideTimer);
  notification._hideTimer = setTimeout(() => {
    notification.classList.add("notification-hidden");
    setTimeout(() => {
      notification.hidden = true;
    }, 300);
  }, 3000);
}

renderPlaylist();
renderInstances();
renderResults();
loadInstances();
