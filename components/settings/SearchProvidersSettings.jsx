import { useApp } from "../../app/AppProvider";

export default function SearchProvidersSettings({ t }) {
  const { state, dispatch } = useApp();
  const providers = state.searchProviders;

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

  function move(index, dir) {
    const next = [...providers];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;

    [next[index], next[target]] = [next[target], next[index]];
    update(next);
  }

  function addProvider() {
    update([
      ...providers,
      {
        id: Date.now().toString(),
        name: "Новый поисковик",
        url: "https://example.com/search?q=",
        home: "https://example.com",
        enabled: true
      }
    ]);
  }

  function updateField(id, field, value) {
    update(
      providers.map(p =>
        p.id === id ? { ...p, [field]: value } : p
      )
    );
  }

  return (
    <div>
      {providers.map((p, i) => (
        <div
          key={p.id}
          style={{
            border: "1px solid rgba(255,255,255,.1)",
            borderRadius: 10,
            padding: 12,
            marginBottom: 12
          }}
        >
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input
              type="checkbox"
              checked={p.enabled !== false}
              onChange={() => toggle(p.id)}
            />

            <strong>{p.name}</strong>

            <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
              <button onClick={() => move(i, -1)}>↑</button>
              <button onClick={() => move(i, 1)}>↓</button>
            </div>
          </div>

          <div style={{ marginTop: 8 }}>
            <label>URL поиска</label>
            <input
              type="url"
              value={p.url}
              onChange={e =>
                updateField(p.id, "url", e.target.value)
              }
            />
          </div>

          <div style={{ marginTop: 8 }}>
            <label>Главная страница</label>
            <input
              type="url"
              value={p.home}
              onChange={e =>
                updateField(p.id, "home", e.target.value)
              }
            />
          </div>
        </div>
      ))}

      <button onClick={addProvider}>＋ Добавить поисковик</button>
    </div>
  );
}
