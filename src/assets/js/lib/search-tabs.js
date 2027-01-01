export function normalizeTabKey(query) {
  return String(query ?? "").trim().toLowerCase();
}

export function closeTabByKey(tabs, activeTabIndex, key) {
  const normalized = normalizeTabKey(key);
  const index = (tabs || []).findIndex((tab) => normalizeTabKey(tab.query) === normalized);
  if (index === -1) return { tabs: tabs || [], activeTabIndex, closed: false };
  const nextTabs = tabs.filter((_, i) => i !== index);
  let nextActive = activeTabIndex;
  if (activeTabIndex === index) {
    nextActive = nextTabs.length === 0 ? -1 : Math.min(index, nextTabs.length - 1);
  } else if (activeTabIndex > index) {
    nextActive = activeTabIndex - 1;
  }
  return { tabs: nextTabs, activeTabIndex: nextActive, closed: true };
}

export function findTabIndexByKey(tabs, key) {
  const normalized = normalizeTabKey(key);
  return (tabs || []).findIndex((tab) => normalizeTabKey(tab.query) === normalized);
}

export function selectOrCreateTab(tabs, term) {
  const query = String(term ?? "").trim();
  const key = normalizeTabKey(query);
  const existingIndex = findTabIndexByKey(tabs, key);
  if (existingIndex !== -1) {
    return { tabs, activeTabIndex: existingIndex, created: false, key, query };
  }
  const newTab = {
    query,
    key,
    results: [],
    resultsStatus: "idle",
    resultsError: null,
  };
  return {
    tabs: [...(tabs || []), newTab],
    activeTabIndex: (tabs || []).length,
    created: true,
    key,
    query,
  };
}
