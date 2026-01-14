import { useState } from "react";
import { useApp } from "../app/AppProvider";
import TextLinkModal from "./TextLinkModal";
import TextBlockSettingsModal from "./TextBlockSettingsModal";

export default function TextBlocksPanel() {
  const { state, dispatch } = useApp();

  const [modalBlockId, setModalBlockId] = useState(null);
  const [editingLink, setEditingLink] = useState(null);
  const [settingsBlock, setSettingsBlock] = useState(null);

  if (!state.textBlocks || !state.textBlocks.length) return null;

  function updateBlocks(blocks) {
    dispatch({ type: "UPDATE_TEXT_BLOCKS", payload: blocks });
  }

  function addBlock() {
    updateBlocks([
      ...state.textBlocks,
      {
        id: Date.now().toString(),
        title: "Новый блок",
        color: "#4f46e5",
        hasAdmin: false,
        links: []
      }
    ]);
  }

  function saveLink(blockId, link) {
    updateBlocks(
      state.textBlocks.map(b =>
        b.id !== blockId
          ? b
          : {
              ...b,
              links: b.links.some(l => l.id === link.id)
                ? b.links.map(l => (l.id === link.id ? link : l))
                : [...b.links, link]
            }
      )
    );
    setModalBlockId(null);
    setEditingLink(null);
  }

  function removeLink(blockId, linkId) {
    updateBlocks(
      state.textBlocks.map(b =>
        b.id === blockId
          ? { ...b, links: b.links.filter(l => l.id !== linkId) }
          : b
      )
    );
  }

  return (
    <div style={container}>
      {state.textBlocks.map(block => (
        <div key={block.id} style={blockWrap} className="text-block">
          <div style={{ ...colorBar, background: block.color }} />

          <div style={blockStyle}>
            <div style={header}>
              <strong>{block.title}</strong>

              <span
                className="block-icon"
                title="Настройки блока"
                onClick={() => setSettingsBlock(block)}
              >
                ⚙️
              </span>
            </div>

            <div style={links}>
              {block.links.map(link => (
                <div
                  key={link.id}
                  style={linkRow}
                  className="link-row"
                  title={link.description}
                >
                  <a href={link.url} target="_blank" rel="noreferrer">
                    {link.title}
                  </a>

                  <span style={linkIcons} className="link-icons">
                    <span
                      onClick={() => {
                        setModalBlockId(block.id);
                        setEditingLink(link);
                      }}
                    >
                      ✏️
                    </span>
                    <span
                      onClick={() => removeLink(block.id, link.id)}
                    >
                      ❌
                    </span>
                  </span>
                </div>
              ))}
            </div>

            <div
              style={addLink}
              className="add-link"
              onClick={() => {
                setModalBlockId(block.id);
                setEditingLink(null);
              }}
            >
              ＋ Добавить
            </div>
          </div>
        </div>
      ))}

      <div style={addBlockStyle} onClick={addBlock}>
        ＋ Добавить блок
      </div>

      {modalBlockId && (
        <TextLinkModal
          initial={editingLink}
          hasAdmin={
            state.textBlocks.find(b => b.id === modalBlockId)?.hasAdmin
          }
          onSave={link => saveLink(modalBlockId, link)}
          onClose={() => {
            setModalBlockId(null);
            setEditingLink(null);
          }}
        />
      )}

      {settingsBlock && (
        <TextBlockSettingsModal
          block={settingsBlock}
          onSave={updated => {
            updateBlocks(
              state.textBlocks.map(b =>
                b.id === updated.id ? updated : b
              )
            );
            setSettingsBlock(null);
          }}
          onDelete={id => {
            updateBlocks(state.textBlocks.filter(b => b.id !== id));
            setSettingsBlock(null);
          }}
          onClose={() => setSettingsBlock(null)}
        />
      )}
    </div>
  );
}

/* ===== styles ===== */

const container = {
  display: "flex",
  gap: 20,
  flexWrap: "wrap",
  justifyContent: "center",
  marginTop: 30
};

const blockWrap = {
  display: "flex",
  borderRadius: 14,
  overflow: "hidden"
};

const colorBar = { width: 6 };

const blockStyle = {
  width: 240,
  padding: 12,
  background: "#f9fafb",
  borderRadius: "0 14px 14px 0"
};

const header = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 8
};

const links = {
  display: "flex",
  flexDirection: "column",
  gap: 6,
  marginBottom: 10
};

const linkRow = {
  display: "flex",
  justifyContent: "space-between",
  fontSize: 14
};

const linkIcons = {
  display: "flex",
  gap: 6
};

const addLink = {
  fontSize: 13,
  color: "#555",
  cursor: "pointer",
  opacity: 0.6
};

const addBlockStyle = {
  width: 240,
  padding: 14,
  border: "2px dashed #ccc",
  borderRadius: 14,
  cursor: "pointer",
  textAlign: "center",
  color: "#555"
};
