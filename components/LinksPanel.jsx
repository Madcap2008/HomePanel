// src/components/LinksPanel.jsx

import { useApp } from "../app/AppProvider";

export default function LinksPanel() {
  const { state } = useApp();

  if (!state.links || !state.links.length) return null;

  return (
    <div style={panel}>
      {state.links.map(link => (
        <a
          key={link.id}
          href={link.url}
          target="_blank"
          rel="noreferrer"
          style={item}
        >
          <span>{link.title}</span>

          {link.adminUrl && (
            <a
              href={link.adminUrl}
              target="_blank"
              rel="noreferrer"
              style={admin}
              onClick={e => e.stopPropagation()}
            >
              A
            </a>
          )}
        </a>
      ))}
    </div>
  );
}

const panel = {
  position: "fixed",
  bottom: 20,
  left: "50%",
  transform: "translateX(-50%)",
  display: "flex",
  gap: 12,
  padding: "8px 14px",
  background: "rgba(255,255,255,0.9)",
  borderRadius: 14,
  boxShadow: "0 4px 20px rgba(0,0,0,0.15)"
};

const item = {
  position: "relative",
  padding: "6px 10px",
  background: "#f4f4f4",
  borderRadius: 10,
  textDecoration: "none",
  color: "#000",
  fontSize: 14,
  display: "flex",
  alignItems: "center",
  gap: 6
};

const admin = {
  fontSize: 12,
  fontWeight: "bold",
  padding: "2px 6px",
  background: "#ddd",
  borderRadius: 6,
  textDecoration: "none",
  color: "#000"
};
