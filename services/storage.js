// src/services/storage.js

const STORAGE_KEY = "smart_home_panel_state";

function isChromeStorageAvailable() {
  return (
    typeof chrome !== "undefined" &&
    chrome.storage &&
    chrome.storage.local
  );
}

export function loadState() {
  return new Promise((resolve) => {
    // ✅ Chrome Extension environment
    if (isChromeStorageAvailable()) {
      chrome.storage.local.get([STORAGE_KEY], (result) => {
        resolve(result[STORAGE_KEY] || null);
      });
      return;
    }

    // 🧪 Dev / Browser fallback
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      resolve(raw ? JSON.parse(raw) : null);
    } catch (e) {
      console.warn("Failed to load state from localStorage", e);
      resolve(null);
    }
  });
}

export function saveState(state) {
  return new Promise((resolve) => {
    // ✅ Chrome Extension environment
    if (isChromeStorageAvailable()) {
      chrome.storage.local.set(
        { [STORAGE_KEY]: state },
        () => resolve()
      );
      return;
    }

    // 🧪 Dev / Browser fallback
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("Failed to save state to localStorage", e);
    }

    resolve();
  });
}
