export const STORAGE_KEYS = {
  messages: 'summari_messages',
  favorites: 'summari_favorites',
  summaryStyle: 'summari_summary_style',
};

export function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota exceeded */
  }
}

export function loadFavorites() {
  return loadJSON(STORAGE_KEYS.favorites, []);
}

export function saveFavorites(list) {
  saveJSON(STORAGE_KEYS.favorites, list);
}

export function loadSummaryStyle() {
  return loadJSON(STORAGE_KEYS.summaryStyle, 'structured') || 'structured';
}

export function saveSummaryStyle(style) {
  saveJSON(STORAGE_KEYS.summaryStyle, style);
}
