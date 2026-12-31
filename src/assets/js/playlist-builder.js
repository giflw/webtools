import {
  VIDEO_ID_PATTERN,
  buildYouTubeWatchUrl,
} from "./lib/youtube.js";
import {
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

const PLAYER_LOAD_TIMEOUT_MS = 5000;

const titleInput = document.querySelector("#playlist-title");
const entriesInput = document.querySelector("#playlist-entries");
const playlistForm = document.querySelector("#playlist-form");
const clearButton = document.querySelector("#clear-playlist");
const errorsSummary = document.querySelector("#playlist-errors");
const errorsList = document.querySelector("#playlist-errors-list");
const invalidSummary = document.querySelector("#invalid-entries");
const invalidList = document.querySelector("#invalid-entries-list");
const duplicateSummary = document.querySelector("#duplicate-entries");
const duplicateList = document.querySelector("#duplicate-entries-list");
const resultPanel = document.querySelector("#playlist-result");
const resultGuidance = document.querySelector("#result-guidance");
const resultContent = document.querySelector("#result-content");
const playlistUrlInput = document.querySelector("#playlist-url");
const copyButton = document.querySelector("#copy-playlist");
const openPlaylist = document.querySelector("#open-playlist");
const playlistStatus = document.querySelector("#playlist-status");

const embeddedToggle = document.querySelector("#embedded-toggle");
const embeddedPanel = document.querySelector("#embedded-panel");
const hostSelect = document.querySelector("#invidious-host");
const instancesStatus = document.querySelector("#instances-status");
const instancesError = document.querySelector("#instances-error");
const instancesErrorText = document.querySelector("#instances-error-text");
const retryInstancesButton = document.querySelector("#retry-instances");
const searchForm = document.querySelector("#invidious-search-form");
const searchInput = document.querySelector("#invidious-search");
const searchButton = document.querySelector("#search-button");
const trendingButton = document.querySelector("#trending-button");
const resultsStatus = document.querySelector("#results-status");
const resultsList = document.querySelector("#video-results");
const retryResultsButton = document.querySelector("#retry-results");
const playerPlaceholder = document.querySelector("#player-placeholder");
const playerIframe = document.querySelector("#invidious-player");
const playerStatus = document.querySelector("#player-status");
const currentVideoLabel = document.querySelector("#current-video-label");
const addCurrentButton = document.querySelector("#add-current-video");
const openCurrentVideo = document.querySelector("#open-current-video");
const embeddedStatus = document.querySelector("#embedded-status");

const playlistState = {
  title: "",
  entriesText: "",
  hasAttemptedGenerate: false,
  embeddedIds: [],
};

let draft = derivePlaylistDraft(playlistState);

const embeddedState = {
  open: false,
  instancesStatus: "idle",
  instancesError: null,
  instances: [],
  selectedHost: null,
  searchQuery: "",
  browseMode: "idle",
  resultsStatus: "idle",
  resultsError: null,
  results: [],
  currentVideo: null,
  playerStatus: "idle",
};

let instancesRequestId = 0;
let resultsRequestId = 0;
let resultsController = null;
let playerTimer = null;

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
    hasAttemptedGenerate: playlistState.hasAttemptedGenerate,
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

  const showBlockingErrors =
    draft.hasAttemptedGenerate && draft.validationErrors.length > 0;
  errorsList.replaceChildren();
  if (showBlockingErrors) {
    for (const message of draft.validationErrors) {
      const li = document.createElement("li");
      li.textContent = message;
      errorsList.append(li);
    }
  }
  errorsSummary.hidden = !showBlockingErrors;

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
}

titleInput.addEventListener("input", () => {
  playlistState.title = titleInput.value;
  renderPlaylist();
});

entriesInput.addEventListener("input", () => {
  playlistState.entriesText = entriesInput.value;
  renderPlaylist();
});

playlistForm.addEventListener("submit", (event) => {
  event.preventDefault();
  playlistState.title = titleInput.value;
  playlistState.entriesText = entriesInput.value;
  playlistState.hasAttemptedGenerate = true;
  renderPlaylist();

  if (draft.playlistUrl) {
    playlistStatus.textContent = "Playlist link generated.";
    resultPanel.focus();
  } else {
    playlistStatus.textContent = "";
    errorsSummary.focus();
  }
});

clearButton.addEventListener("click", () => {
  titleInput.value = "";
  entriesInput.value = "";
  playlistState.title = "";
  playlistState.entriesText = "";
  playlistState.hasAttemptedGenerate = false;
  playlistState.embeddedIds = [];
  playlistStatus.textContent = "";
  renderPlaylist();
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
  searchButton.disabled = !hasHost || busy;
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
    instancesError.hidden = true;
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
    instancesStatus.textContent = `Loaded ${count} public ${count === 1 ? "instance" : "instances"}.`;
  }
  updateBrowseButtons();
}

async function loadInstances() {
  const requestId = ++instancesRequestId;
  embeddedState.instancesStatus = "loading";
  embeddedState.instancesError = null;
  renderInstances();

  try {
    const instances = await fetchInstances();
    if (requestId !== instancesRequestId) return;

    embeddedState.instances = instances;
    embeddedState.instancesStatus = "ready";
    embeddedState.instancesError = null;

    const currentIsPresent = instances.some(
      (instance) => instance.uri === embeddedState.selectedHost,
    );
    if (!currentIsPresent) {
      const defaultInstance = selectDefaultInstance(instances);
      embeddedState.selectedHost = defaultInstance ? defaultInstance.uri : null;
    }
    renderInstances();
  } catch {
    if (requestId !== instancesRequestId) return;
    embeddedState.instances = [];
    embeddedState.instancesStatus = "error";
    embeddedState.instancesError =
      "Could not load the public Invidious instances list. Check your connection and try again.";
    embeddedState.selectedHost = null;
    renderInstances();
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
  if (playerIframe.hasAttribute("src")) {
    playerIframe.removeAttribute("src");
  }
  playerIframe.hidden = true;
  playerPlaceholder.hidden = false;
  playerStatus.textContent = "";
  currentVideoLabel.textContent = "No video selected";
  openCurrentVideo.hidden = true;
  openCurrentVideo.removeAttribute("href");
}

function renderCurrentVideo() {
  const video = embeddedState.currentVideo;
  if (!video) {
    currentVideoLabel.textContent = "No video selected";
    openCurrentVideo.hidden = true;
    openCurrentVideo.removeAttribute("href");
    return;
  }

  currentVideoLabel.textContent = video.author
    ? `${video.title} — ${video.author}`
    : video.title;

  const watchUrl = buildYouTubeWatchUrl(video.videoId);
  if (watchUrl) {
    openCurrentVideo.href = watchUrl;
    openCurrentVideo.hidden = false;
  } else {
    openCurrentVideo.hidden = true;
    openCurrentVideo.removeAttribute("href");
  }
}

function renderPlayer() {
  const video = embeddedState.currentVideo;
  const host = embeddedState.selectedHost;
  const embedUrl =
    video && host ? buildEmbedUrl(host, video.videoId) : null;

  if (!embedUrl) {
    if (playerIframe.hasAttribute("src")) {
      playerIframe.removeAttribute("src");
    }
    playerIframe.hidden = true;
    playerPlaceholder.hidden = false;
    return;
  }

  playerPlaceholder.hidden = true;
  playerIframe.hidden = false;
  if (playerIframe.getAttribute("src") !== embedUrl) {
    playerIframe.setAttribute("src", embedUrl);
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

  if (embeddedState.resultsStatus === "idle") {
    resultsStatus.textContent =
      "Search for videos or browse trending using the selected Invidious instance.";
    updateBrowseButtons();
    return;
  }

  if (embeddedState.resultsStatus === "loading") {
    resultsStatus.textContent =
      embeddedState.browseMode === "trending"
        ? "Loading trending videos…"
        : "Searching…";
    updateBrowseButtons();
    return;
  }

  if (embeddedState.resultsStatus === "empty") {
    resultsStatus.textContent = "No videos found.";
    updateBrowseButtons();
    return;
  }

  if (embeddedState.resultsStatus === "error") {
    resultsStatus.textContent =
      embeddedState.resultsError ||
      "Could not load videos from this Invidious instance.";
    resultsStatus.classList.add("is-error");
    retryResultsButton.textContent =
      embeddedState.browseMode === "trending" ? "Retry trending" : "Retry search";
    retryResultsButton.hidden = false;
    updateBrowseButtons();
    return;
  }

  const count = embeddedState.results.length;
  resultsStatus.textContent = `Loaded ${count} ${count === 1 ? "video" : "videos"}.`;

  for (const result of embeddedState.results) {
    const li = document.createElement("li");
    li.className = "video-result";

    const button = document.createElement("button");
    button.type = "button";
    button.className = "result-button";
    button.dataset.videoId = result.videoId;
    const isCurrent = embeddedState.currentVideo?.videoId === result.videoId;
    button.setAttribute("aria-pressed", String(isCurrent));
    if (isCurrent) button.classList.add("is-current");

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
    li.append(button);
    resultsList.append(li);
  }
  updateBrowseButtons();
}

function selectVideo(result) {
  const host = embeddedState.selectedHost;
  if (!host || !result || !VIDEO_ID_PATTERN.test(result.videoId)) return;

  const embedUrl = buildEmbedUrl(host, result.videoId);
  if (!embedUrl) return;

  const isSame =
    embeddedState.currentVideo?.videoId === result.videoId &&
    playerIframe.getAttribute("src") === embedUrl;

  embeddedState.currentVideo = {
    videoId: result.videoId,
    title: result.title,
    author: result.author,
    thumbnail: result.thumbnail ?? null,
  };

  if (isSame) {
    renderCurrentVideo();
    updateResultSelection();
    return;
  }

  clearPlayerTimer();
  embeddedState.playerStatus = "loading";
  renderCurrentVideo();
  renderPlayer();
  updateResultSelection();
  playerStatus.textContent = "Loading video in the embedded player…";

  playerTimer = setTimeout(() => {
    playerTimer = null;
    if (
      embeddedState.currentVideo?.videoId === result.videoId &&
      embeddedState.playerStatus === "loading"
    ) {
      embeddedState.playerStatus = "warning";
      playerStatus.textContent =
        "The embedded player may not have loaded. Try another Invidious instance or open the video on YouTube.";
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

async function runBrowse(mode, query = "") {
  const host = embeddedState.selectedHost;
  if (!host) return;

  if (resultsController) resultsController.abort();
  const controller = new AbortController();
  resultsController = controller;
  const requestId = ++resultsRequestId;

  embeddedState.browseMode = mode;
  if (mode === "search") embeddedState.searchQuery = query;
  embeddedState.results = [];
  embeddedState.resultsStatus = "loading";
  embeddedState.resultsError = null;
  renderResults();

  try {
    const results =
      mode === "search"
        ? await searchVideos(host, query, { signal: controller.signal })
        : await fetchTrendingVideos(host, { signal: controller.signal });

    if (requestId !== resultsRequestId || controller.signal.aborted) return;
    resultsController = null;

    embeddedState.results = results;
    embeddedState.resultsStatus = results.length === 0 ? "empty" : "ready";
    embeddedState.resultsError = null;
  } catch (error) {
    if (
      requestId !== resultsRequestId ||
      controller.signal.aborted ||
      error?.code === "aborted"
    ) {
      return;
    }
    resultsController = null;
    embeddedState.results = [];
    embeddedState.resultsStatus = "error";
    embeddedState.resultsError =
      "Could not load videos from this Invidious instance.";
    clearCurrentVideo();
  }

  renderResults();
}

function setEmbeddedOpen(open) {
  embeddedState.open = open;
  embeddedPanel.hidden = !open;
  embeddedToggle.setAttribute("aria-expanded", String(open));
  if (open && embeddedState.instancesStatus === "idle") {
    loadInstances();
  }
}

embeddedToggle.addEventListener("click", () => {
  setEmbeddedOpen(!embeddedState.open);
});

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
  renderResults();
  renderCurrentVideo();
  updateBrowseButtons();
  embeddedStatus.textContent =
    "Switched Invidious instance. Search or browse to pick a video.";
});

retryInstancesButton.addEventListener("click", () => {
  loadInstances();
});

searchInput.addEventListener("input", () => {
  embeddedState.searchQuery = searchInput.value;
});

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  embeddedState.searchQuery = searchInput.value;
  const query = searchInput.value.trim();
  if (!query) {
    resultsStatus.textContent = "Enter a search term.";
    return;
  }
  if (!embeddedState.selectedHost) {
    resultsStatus.textContent = "Select an Invidious instance first.";
    return;
  }
  runBrowse("search", query);
});

trendingButton.addEventListener("click", () => {
  if (!embeddedState.selectedHost) return;
  runBrowse("trending");
});

retryResultsButton.addEventListener("click", () => {
  if (embeddedState.browseMode === "trending") {
    runBrowse("trending");
  } else {
    runBrowse("search", embeddedState.searchQuery.trim());
  }
});

addCurrentButton.addEventListener("click", () => {
  const video = embeddedState.currentVideo;
  if (!video || !VIDEO_ID_PATTERN.test(video.videoId)) {
    embeddedStatus.textContent = "Select a video first.";
    return;
  }

  playlistState.title = titleInput.value;
  playlistState.entriesText = entriesInput.value;
  draft = derivePlaylistDraft({
    title: playlistState.title,
    entriesText: playlistState.entriesText,
    hasAttemptedGenerate: playlistState.hasAttemptedGenerate,
    embeddedIds: playlistState.embeddedIds,
  });

  if (draft.entries.some((entry) => entry.videoId === video.videoId)) {
    embeddedStatus.textContent = "That video is already in the playlist.";
    return;
  }

  const watchUrl = buildYouTubeWatchUrl(video.videoId);
  if (!watchUrl) {
    embeddedStatus.textContent = "Select a video first.";
    return;
  }

  const currentText = playlistState.entriesText.trimEnd();
  playlistState.entriesText = currentText ? `${currentText}\n${watchUrl}` : watchUrl;
  if (!playlistState.embeddedIds.includes(video.videoId)) {
    playlistState.embeddedIds.push(video.videoId);
  }
  playlistState.hasAttemptedGenerate = true;
  entriesInput.value = playlistState.entriesText;
  renderPlaylist();
  embeddedStatus.textContent = "Video added to playlist.";
});

playerIframe.addEventListener("load", () => {
  if (
    !embeddedState.currentVideo ||
    embeddedState.playerStatus !== "loading"
  ) {
    return;
  }
  clearPlayerTimer();
  embeddedState.playerStatus = "ready";
  playerStatus.textContent = "Video loaded in the embedded player.";
});

playerIframe.addEventListener("error", () => {
  if (!embeddedState.currentVideo) return;
  embeddedState.playerStatus = "warning";
  playerStatus.textContent =
    "The embedded player may not have loaded. Try another Invidious instance or open the video on YouTube.";
});

renderPlaylist();
renderInstances();
renderResults();
renderCurrentVideo();
renderPlayer();
