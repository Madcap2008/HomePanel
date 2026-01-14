import { useApp } from "../../../app/AppProvider";
import { useRef } from "react";

export default function SearchSettings({ t }) {
  const { state, dispatch } = useApp();
  const providers = state.searchProviders || [];
  const dragIndex = useRef(null);

  function normalize(p) {
    return {
      ...p,
      title: p.title ?? "",
      queryUrl: p.queryUrl ?? "",
      homeUrl: p.homeUrl ?? "",
      enabled: !!p.enabled
    };
  }

  function update(list) {
    dispatch({ type: "UPDATE_SEARCH_PROVIDERS", payload: list });
  }

  function toggle(id) {
    update(
      providers.map(p =>
        p.id === id ? { ...p, enabled: !p.enabled } : p
      )
    );
  }

  function removeProvider(id) {
    update(providers.filter(p => p.id !== id));
  }

  function updateField(id, field, value) {
    update(
      providers.map(p =>
        p.id === id
          ? { ...p, [field]: value, updatedAt: Date.now() }
          : p
      )
    );
  }

  function addProvider() {
    update([
      ...providers,
      {
        id: "tmp-" + Date.now(),
        title: "",
        queryUrl: "",
        homeUrl: "",
        enabled: false,
        order: providers.length,
        source: "user",
        isNew: true,
        createdAt: Date.now(),
        updatedAt: Date.now()
      }
    ]);
  }

  function saveNewProvider(p) {
    const title = p.title.trim();
    const queryUrl = p.queryUrl.trim();
    if (!title || !queryUrl) return;

    update(
      providers.map(x =>
        x.id === p.id
          ? {
              ...x,
              id: Date.now().toString(),
              title,
              queryUrl,
              enabled: true,
              isNew: false
            }
          : x
      )
    );
  }

  function onDragStart(index) {
    dragIndex.current = index;
  }

  function onDrop(index) {
    const from = dragIndex.current;
    if (from === null || from === index) return;

    const sorted = providers
      .slice()
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    const moved = sorted.splice(from, 1)[0];
    sorted.splice(index, 0, moved);

    update(
      sorted.map((p, i) => ({ ...p, order: i }))
    );

    dragIndex.current = null;
  }

  const sorted = providers
    .map(normalize)
    .slice()
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <div>
      <h3>{t?.searchProviders || "Поисковые системы"}</h3>

      {sorted.map((p, i) => {
        const invalid = !p.title.trim() || !p.queryUrl.trim();

        return (
          <div
            key={p.id}
            draggable
            onDragStart={() => onDragStart(i)}
            onDragOver={e => e.preventDefault()}
            onDrop={() => onDrop(i)}
            style={{
              border: "1px solid rgba(255,255,255,.15)",
              borderRadius: 14,
              padding: 14,
              marginBottom: 14,
              background: "rgba(255,255,255,.03)",
              opacity: p.isNew && invalid ? 0.6 : 1
            }}
          >
            {/* header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10
              }}
            >
              <span
                title="Перетащить"
                style={{
                  cursor: "grab",
                  fontSize: 18,
                  userSelect: "none"
                }}
              >
                ≡
              </span>

              <input
                type="checkbox"
                disabled={p.isNew && invalid}
                checked={p.enabled}
                onChange={() => toggle(p.id)}
              />

              <strong>{p.title || "Новый поисковик"}</strong>

              <button
                onClick={() => removeProvider(p.id)}
                style={{
                  marginLeft: "auto",
                  color: "#ff6b6b"
                }}
              >
                ✕
              </button>
            </div>

            {/* fields */}
            <div style={{ marginTop: 10 }}>
              <label>Название</label>
              <input
                type="text"
                value={p.title}
                onChange={e =>
                  updateField(p.id, "title", e.target.value)
                }
              />
            </div>

            <div style={{ marginTop: 10 }}>
              <label>URL поиска</label>
              <input
                type="url"
                placeholder="https://example.com/search?q={query}"
                value={p.queryUrl}
                onChange={e =>
                  updateField(p.id, "queryUrl", e.target.value)
                }
              />
            </div>

            <div style={{ marginTop: 10 }}>
              <label>Главная страница</label>
              <input
                type="url"
                value={p.homeUrl}
                onChange={e =>
                  updateField(p.id, "homeUrl", e.target.value)
                }
              />
            </div>

            {p.isNew && (
              <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                <button
                  disabled={invalid}
                  onClick={() => saveNewProvider(p)}
                >
                  Сохранить
                </button>
                <button
                  onClick={() => removeProvider(p.id)}
                  style={{ color: "#ff6b6b" }}
                >
                  Отмена
                </button>
              </div>
            )}
          </div>
        );
      })}

      <button onClick={addProvider}>
        ＋ Добавить поисковик
      </button>
    </div>
  );
}
