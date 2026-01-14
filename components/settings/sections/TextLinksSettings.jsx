import { useState } from "react";
import { useApp } from "../../../app/AppProvider";

export default function TextLinksSettings() {
  const { state, dispatch } = useApp();
  const [draft, setDraft] = useState({
    title: "",
    url: "",
    adminUrl: ""
  });

  function addLink() {
    if (!draft.title || !draft.url) return;

    dispatch({
      type: "UPDATE_LINKS",
      payload: [
        ...state.links,
        {
          id: Date.now().toString(),
          title: draft.title,
          url: draft.url,
          adminUrl: draft.adminUrl || null,
          type: draft.adminUrl ? "text-admin" : "text"
        }
      ]
    });

    setDraft({ title: "", url: "", adminUrl: "" });
  }

  function remove(id) {
    dispatch({
      type: "UPDATE_LINKS",
      payload: state.links.filter(l => l.id !== id)
    });
  }

  return (
    <div>
      <h2>Текстовые ссылки</h2>

      {state.links.map(link => (
        <div key={link.id} style={row}>
          <span>{link.title}</span>
          <button onClick={() => remove(link.id)}>✕</button>
        </div>
      ))}

      <hr />

      <input
        placeholder="Название"
        value={draft.title}
        onChange={e => setDraft({ ...draft, title: e.target.value })}
      />
      <input
        placeholder="URL"
        value={draft.url}
        onChange={e => setDraft({ ...draft, url: e.target.value })}
      />
      <input
        placeholder="Admin URL (необязательно)"
        value={draft.adminUrl}
        onChange={e => setDraft({ ...draft, adminUrl: e.target.value })}
      />

      <button onClick={addLink}>Добавить</button>
    </div>
  );
}

const row = {
  display: "flex",
  justifyContent: "space-between",
  marginBottom: 8
};
