import { useApp } from "../../../app/AppProvider";
import { useState } from "react";

export default function VisualLinksSettings() {
  const { state, dispatch } = useApp();
  const categories = state.visualCategories || [];
  const [newTitle, setNewTitle] = useState("");

  function update(list) {
    dispatch({
      type: "UPDATE_VISUAL_CATEGORIES",
      payload: list
    });
  }

  function addCategory() {
    if (!newTitle.trim()) return;

    update([
      ...categories,
      {
        id: Date.now().toString(),
        title: newTitle.trim()
      }
    ]);

    setNewTitle("");
  }

  function rename(id, title) {
    update(
      categories.map(c =>
        c.id === id ? { ...c, title } : c
      )
    );
  }

  function remove(id) {
    update(categories.filter(c => c.id !== id));
  }

  return (
    <div>
      <h3>Визуальные ссылки — категории</h3>

      {categories.map(cat => (
        <div
          key={cat.id}
          style={{
            display: "flex",
            gap: 8,
            marginBottom: 8,
            alignItems: "center"
          }}
        >
          <input
            type="text"
            value={cat.title}
            disabled={cat.system}
            onChange={e =>
              rename(cat.id, e.target.value)
            }
          />

          {!cat.system && (
            <button
              className="danger"
              onClick={() => remove(cat.id)}
            >
              ✕
            </button>
          )}
        </div>
      ))}

      <div style={{ marginTop: 12 }}>
        <input
          type="text"
          placeholder="Новая категория"
          value={newTitle}
          onChange={e => setNewTitle(e.target.value)}
        />
        <button onClick={addCategory}>
          Добавить
        </button>
      </div>
    </div>
  );
}
