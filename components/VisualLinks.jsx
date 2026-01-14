import { useApp } from "../app/AppProvider";

export default function VisualLinks() {
  const { state, dispatch } = useApp();
  const { visualLinks } = state;

  if (!visualLinks.length) return null;

  function onClick(link) {
    const updated = visualLinks.map(v =>
      v.id === link.id ? { ...v, clicks: (v.clicks || 0) + 1 } : v
    );
    dispatch({ type: "UPDATE_VISUAL_LINKS", payload: updated });
    window.open(link.url, "_blank");
  }

  return (
    <div style={wrap}>
      {visualLinks.map(link => (
        <div key={link.id} style={tile} onClick={() => onClick(link)}>
          <img src={link.image} alt="" style={img} />
          <div>{link.title}</div>
        </div>
      ))}
    </div>
  );
}

const wrap = {
  display: "flex",
  gap: 16,
  justifyContent: "center",
  marginTop: 20
};

const tile = {
  width: 140,
  cursor: "pointer",
  textAlign: "center"
};

const img = {
  width: "100%",
  borderRadius: 12
};
