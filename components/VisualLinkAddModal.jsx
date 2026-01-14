import { useState } from "react";
import { useApp } from "../app/AppProvider";

export default function VisualLinkAddModal({ onClose, categoryId }) {
  const { dispatch } = useApp();

  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [image, setImage] = useState("");

  function save() {
    if (!title.trim() || !url.trim()) return;

    dispatch({
      type: "ADD_VISUAL_LINK",
      payload: {
        id: crypto.randomUUID(),
        title: title.trim(),
        url: url.trim(),
        image: image.trim() || null,
        categoryId,
        clicks: 0,
        createdAt: Date.now()
      }
    });

    onClose();
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h3>Добавить сайт</h3>

        <label>
          Название
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
        </label>

        <label>
          URL
          <input
            value={url}
            onChange={e => setUrl(e.target.value)}
            placeholder="https://"
          />
        </label>

        <label>
          Картинка (необязательно)
          <input
            value={image}
            onChange={e => setImage(e.target.value)}
            placeholder="https://..."
          />
        </label>

        <div className="modal-actions">
          <button onClick={save}>Сохранить</button>
          <button onClick={onClose}>Отмена</button>
        </div>
      </div>
    </div>
  );
}
