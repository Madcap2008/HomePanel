import { useState } from "react";
import { useApp } from "../../app/AppProvider";

export default function AddLinkModal({ blockId, onClose }) {
  const { state, dispatch } = useApp();
  const [data, setData] = useState({
    title: "",
    url: "",
    adminUrl: "",
    description: ""
  });

  function save() {
    const blocks = state.textBlocks.map(b => {
      if (b.id !== blockId) return b;

      return {
        ...b,
        links: [
          ...b.links,
          {
            id: Date.now().toString(),
            ...data,
            adminUrl: data.adminUrl || null
          }
        ]
      };
    });

    dispatch({ type: "UPDATE_TEXT_BLOCKS", payload: blocks });
    onClose();
  }

  return (
    <div style={overlay}>
      <div style={modal}>
        <h3>Добавить сайт</h3>

        <input placeholder="Название" onChange={e => setData({ ...data, title: e.target.value })} />
        <input placeholder="URL" onChange={e => setData({ ...data, url: e.target.value })} />
        <input placeholder="Админка (если есть)" onChange={e => setData({ ...data, adminUrl: e.target.value })} />
        <textarea placeholder="Описание" onChange={e => setData({ ...data, description: e.target.value })} />

        <button onClick={save}>Сохранить</button>
        <button onClick={onClose}>Отмена</button>
      </div>
    </div>
  );
}

const overlay = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,.4)"
};

const modal = {
  background: "#fff",
  padding: 20,
  borderRadius: 12,
  width: 320,
  margin: "100px auto",
  display: "flex",
  flexDirection: "column",
  gap: 8
};
