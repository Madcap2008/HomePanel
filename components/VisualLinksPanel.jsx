import React, { useMemo, useState } from "react";
import { useApp } from "../app/AppProvider";

export default function VisualLinksPanel() {
  const { state, dispatch } = useApp();

  const categories = state.visualCategories || [];
  const links = state.visualLinks || [];

  const [activeCategoryId, setActiveCategoryId] = useState(
    categories[0]?.id
  );

  /* ===== Popular (virtual, no drag) ===== */
  const popularLinks = useMemo(() => {
    return [...links]
      .filter(l => (l.clicks || 0) > 0)
      .sort((a, b) => (b.clicks || 0) - (a.clicks || 0))
      .slice(0, 12);
  }, [links]);

  const isPopular = activeCategoryId === "popular";

  const visibleLinks = isPopular
    ? popularLinks
    : links.filter(l => l.categoryId === activeCategoryId);

  /* ===== Tabs drag ===== */
  function onTabDragStart(e, id) {
    e.dataTransfer.setData("tab", id);
  }

  function onTabDrop(e, targetId) {
    const sourceId = e.dataTransfer.getData("tab");
    if (!sourceId || sourceId === targetId) return;

    const list = [...categories];
    const from = list.findIndex(c => c.id === sourceId);
    const to = list.findIndex(c => c.id === targetId);
    if (from === -1 || to === -1) return;

    const [moved] = list.splice(from, 1);
    list.splice(to, 0, moved);

    dispatch({ type: "UPDATE_VISUAL_CATEGORIES", payload: list });
  }

  /* ===== Tiles drag (NOT in popular) ===== */
  function onTileDragStart(e, id) {
    e.dataTransfer.setData("tile", id);
  }

  function onTileDrop(e, targetId) {
    if (isPopular) return;

    const sourceId = e.dataTransfer.getData("tile");
    if (!sourceId || sourceId === targetId) return;

    const list = [...links];
    const from = list.findIndex(l => l.id === sourceId);
    const to = list.findIndex(l => l.id === targetId);
    if (from === -1 || to === -1) return;

    const [moved] = list.splice(from, 1);
    list.splice(to, 0, moved);

    dispatch({ type: "UPDATE_VISUAL_LINKS", payload: list });
  }

  return (
    <section className="visual-links-panel">
      {/* ===== Tabs ===== */}
      <div className="visual-tabs">
        {categories.map(cat => (
          <div
            key={cat.id}
            className={
              "visual-tab" +
              (cat.id === activeCategoryId ? " active" : "")
            }
            draggable
            onDragStart={e => onTabDragStart(e, cat.id)}
            onDragOver={e => e.preventDefault()}
            onDrop={e => onTabDrop(e, cat.id)}
            onClick={() => setActiveCategoryId(cat.id)}
          >
            {cat.title}
          </div>
        ))}

        {/* ➕ only tab */}
        <div
          className="visual-tab add-tab"
          onClick={() =>
            dispatch({ type: "OPEN_ADD_VISUAL_CATEGORY" })
          }
        >
          ＋
        </div>
      </div>

      {/* ===== Tiles ===== */}
      <div className="visual-tiles">
        {visibleLinks.map(tile => (
          <div
            key={tile.id}
            className="visual-tile"
            draggable={!isPopular}
            onDragStart={e => onTileDragStart(e, tile.id)}
            onDragOver={e => e.preventDefault()}
            onDrop={e => onTileDrop(e, tile.id)}
          >
            <div className="tile-image">
              {tile.image ? (
                <img src={tile.image} alt="" />
              ) : (
                <div className="tile-placeholder">🌐</div>
              )}
            </div>

            <span>{tile.title}</span>

            {/* hover controls */}
            <div className="tile-controls">
              ✏️ ❌
            </div>
          </div>
        ))}

        {/* Add tile field (RESTORED) */}
        {!isPopular && (
          <div
            className="visual-tile add-tile"
onClick={() =>
  dispatch({
    type: "OPEN_ADD_VISUAL_LINK",
    payload: activeCategoryId
  })
}
          >
            ＋ Добавить сайт
          </div>
        )}
      </div>
    </section>
  );
}
