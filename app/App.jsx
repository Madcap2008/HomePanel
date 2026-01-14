// src/app/App.jsx

import React, { useState } from "react";
import { useApp } from "./AppProvider";

import SearchBar from "../components/SearchBar";
import VisualLinksPanel from "../components/VisualLinksPanel";
import TextBlocksPanel from "../components/TextBlocksPanel";
import SettingsModal from "../components/SettingsModal";

import { getTranslator } from "../i18n";

export default function App() {
  const { state } = useApp();
  const [showSettings, setShowSettings] = useState(false);

  if (!state.initialized) {
    return <div>Loading...</div>;
  }

  const t = getTranslator(state.settings.language);

  return (
    <div>
      {/* Кнопка настроек */}
      <button
        onClick={() => setShowSettings(true)}
        style={gearStyle}
        title="Настройки"
      >
        ⚙️
      </button>

      {/* Поиск */}
      {state.settings.showSearch && (
        <SearchBar
          t={{
            searchPlaceholder: t("search.placeholder"),
            searchBtn: t("search.button")
          }}
        />
      )}

      {/* Визуальные плитки */}
      {state.settings.showVisualLinks && <VisualLinksPanel />}

      {/* Текстовые блоки ссылок */}
      {state.settings.showTextLinks && <TextBlocksPanel />}

      {/* Окно настроек */}
      {showSettings && (
        <SettingsModal
          t={t}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}

const gearStyle = {
  position: "fixed",
  top: 16,
  right: 16,
  background: "none",
  border: "none",
  fontSize: 22,
  cursor: "pointer",
  zIndex: 1000
};
