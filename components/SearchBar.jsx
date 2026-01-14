import { useState, useMemo } from "react";
import { useApp } from "../app/AppProvider";

export default function SearchBar({ t }) {
  const { state } = useApp();

  const providers = state.searchProviders || [];

  // берём ТОЛЬКО включённые и сортируем по order
  const activeProviders = useMemo(() => {
    return providers
      .filter(p => p.enabled)
      .slice()
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [providers]);

  const [query, setQuery] = useState("");
  const [currentId, setCurrentId] = useState(
    activeProviders[0]?.id
  );
  const [isRecording, setIsRecording] = useState(false);

  const currentProvider =
    activeProviders.find(p => p.id === currentId) ||
    activeProviders[0];

  function doSearch(e) {
    e.preventDefault();
    if (!currentProvider) return;

    const q = query.trim();

    if (!q && currentProvider.homeUrl) {
      window.open(currentProvider.homeUrl, "_blank");
      return;
    }

    const url = currentProvider.queryUrl.replace(
      "{query}",
      encodeURIComponent(q)
    );

    window.open(url, "_blank");
  }

  function startVoice() {
    const Speech =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Speech) return alert("Speech API not supported");

    const rec = new Speech();
    rec.lang = state.language === "ru" ? "ru-RU" : "en-US";

    rec.onstart = () => setIsRecording(true);
    rec.onend = () => setIsRecording(false);
    rec.onresult = e =>
      setQuery(e.results[0][0].transcript);

    rec.start();
  }

  if (!activeProviders.length) return null;

  return (
    <div className="search-section">
      <form className="search-wrapper" onSubmit={doSearch}>
        <select
          className="search-engine-select"
          value={currentId}
          onChange={e => setCurrentId(e.target.value)}
        >
          {activeProviders.map(p => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>

        <div className="input-with-voice">
          <input
            className="search-input"
            value={query}
            onChange={e => setQuery(e.target.value)}
placeholder={
  state.language === "ru"
    ? `Искать в ${currentProvider.title}`
    : `Search in ${currentProvider.title}`
}
            autoFocus
          />

          <button
            type="button"
            className={`voice-btn ${isRecording ? "recording" : ""}`}
            onClick={startVoice}
          >
            {isRecording ? "🛑" : "🎤"}
          </button>
        </div>

        <button type="submit" className="search-button">
          {t?.searchBtn || "Поиск"}
        </button>
      </form>
    </div>
  );
}
