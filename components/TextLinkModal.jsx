import { useState, useEffect } from "react";

export default function TextLinkModal({
  initial,
  hasAdmin,
  onSave,
  onClose
}) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [adminUrl, setAdminUrl] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (initial) {
      setTitle(initial.title || "");
      setUrl(initial.url || "");
      setAdminUrl(initial.adminUrl || "");
      setDescription(initial.description || "");
    }
  }, [initial]);

  function submit(e) {
    e.preventDefault();
    onSave({
      id: initial?.id || Date.now().toString(),
      title,
      url,
      adminUrl: hasAdmin ? adminUrl : "",
      description
    });
  }

  return (
    <div style={overlay}>
      <form style={modal} onSubmit={submit}>
        <h3>{initial ? "Редактировать ссылку" : "Добавить ссылку"}</h3>

        <input
          placeholder="Название"
          value={title}
          onChange={e => setTitle(e.target.value)}
          required
        />

        <input
          placeholder="URL"
          value={url}
          onChange={e => setUrl(e.target.value)}
          required
        />

        {hasAdmin && (
          <input
            placeholder="Админка (URL)"
            value={adminUrl}
            onChange={e => setAdminUrl(e.target.value)}
          />
        )}

        <textarea
          placeholder="Краткое описание"
          value={description}
          onChange={e => setDescription(e.target.value)}
        />

        <div style={actions}>
          <button type="submit">Сохранить</button>
          <button type="button" onClick={onClose}>
            Отмена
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
  gap: 10
};

const actions = {
  display: "flex",
  justifyContent: "flex-end",
  gap: 10,
  marginTop: 10
};
