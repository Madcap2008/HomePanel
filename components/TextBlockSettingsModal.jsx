import { useState, useEffect } from "react";

export default function TextBlockSettingsModal({
  block,
  onSave,
  onDelete,
  onClose
}) {
  const [title, setTitle] = useState("");
  const [color, setColor] = useState("#4f46e5");
  const [hasAdmin, setHasAdmin] = useState(false);

  useEffect(() => {
    if (block) {
      setTitle(block.title);
      setColor(block.color);
      setHasAdmin(block.hasAdmin);
    }
  }, [block]);

  function submit(e) {
    e.preventDefault();
    onSave({
      ...block,
      title,
      color,
      hasAdmin
    });
  }

  return (
    <div style={overlay}>
      <form style={modal} onSubmit={submit}>
        <h3>Настройки блока</h3>

        <label>
          Название блока
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
          />
        </label>

        <label>
          Цвет полосы
          <input
            type="color"
            value={color}
            onChange={e => setColor(e.target.value)}
          />
        </label>

        <label style={checkbox}>
          <input
            type="checkbox"
            checked={hasAdmin}
            onChange={e => setHasAdmin(e.target.checked)}
          />
          Есть админ-панели
        </label>

        <div style={actions}>
          <button type="submit">Сохранить</button>
          <button type="button" onClick={onClose}>
            Отмена
          </button>
          <button
            type="button"
            onClick={() => {
              if (confirm("Удалить блок целиком?")) {
                onDelete(block.id);
              }
            }}
            style={danger}
          >
            Удалить блок
          </button>
        </div>
      </form>
    </div>
  );
}

/* ===== styles ===== */

const overlay = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,.4)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 1000
};

const modal = {
  background: "#fff",
  padding: 20,
  width: 360,
  borderRadius: 12,
  display: "flex",
  flexDirection: "column",
  gap: 12
};

const checkbox = {
  display: "flex",
  gap: 8,
  alignItems: "center"
};

const actions = {
  display: "flex",
  flexDirection: "column",
  gap: 8,
  marginTop: 10
};

const danger = {
  background: "#fee2e2",
  color: "#991b1b"
};
