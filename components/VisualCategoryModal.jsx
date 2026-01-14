// src/components/VisualCategoryModal.jsx

import { useState } from "react";
import { useApp } from "../app/AppProvider";

export default function VisualCategoryModal({
  mode,            // "add" | "edit"
  category,
  onClose
}) {
  const { state, dispatch } = useApp();

  const [title, setTitle] = useState(category?.title || "");

  const save = () => {
    if (!title.trim()) return;

    if (mode === "add") {
      dispatch({
        type: "UPDATE_VISUAL_CATEGORIES",
        payload: [
          ...state.visualCategories,
          {
            id: crypto.randomUUID(),
            title: title.trim()
          }
        ]
      });
    }

    if (mode === "edit") {
      dispatch({
        type: "UPDATE_VISUAL_CATEGORIES",
        payload: state.visualCategories.map(c =>
          c.id === category.id
            ? { ...c, title: title.trim() }
            : c
        )
      });
    }

    onClose();
  };

  const remove = () => {
    if (!window.confirm("Удалить категорию?")) return;

    dispatch({
      type: "UPDATE_VISUAL_CATEGORIES",
      payload: state.visualCategories.filter(
        c => c.id !== category.id
      )
    });

    dispatch({
      type: "UPDATE_VISUAL_LINKS",
      payload: state.visualLinks.map(l =>
        l.categoryId === category.id
          ? { ...l, categoryId: "general" }
          : l
      )
    });

    onClose();
  };

  return (
    <div className="popup-overlay" onClick={onClose}>
      <div className="popup" onClick={e => e.stopPropagation()}>
        <h3>
          {mode === "add"
            ? "Добавить категорию"
            : "Редактировать категорию"}
        </h3>

        <input
          placeholder="Название категории"
          value={title}
          onChange={e => setTitle(e.target.value)}
          autoFocus
        />

        <div className="popup-actions">
          <button onClick={save}>
            {mode === "add" ? "Добавить" : "Сохранить"}
          </button>

          {mode === "edit" && !category.system && (
            <button
              className="danger"
              onClick={remove}
            >
              Удалить
            </button>
          )}

          <button onClick={onClose}>Отмена</button>
        </div>
      </div>
    </div>
  );
}
