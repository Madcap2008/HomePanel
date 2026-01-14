// src/components/SearchProviderList.jsx

import React from "react";
import { useApp } from "../app/AppProvider";

export default function SearchProviderList() {
  const { state, dispatch } = useApp();

  return (
    <div style={styles.list}>
      {state.searchProviders.map(provider => (
        <button
          key={provider.id}
          onClick={() =>
            dispatch({
              type: "SET_ACTIVE_SEARCH_PROVIDER",
              payload: provider.id
            })
          }
          style={{
            ...styles.button,
            ...(provider.enabled ? styles.active : {})
          }}
        >
          {provider.title}
        </button>
      ))}
    </div>
  );
}

const styles = {
  list: {
    marginTop: "12px",
    display: "flex",
    justifyContent: "center",
    gap: "8px",
    flexWrap: "wrap"
  },
  button: {
    padding: "6px 12px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    background: "#fff",
    cursor: "pointer"
  },
  active: {
    background: "#000",
    color: "#fff",
    borderColor: "#000"
  }
};
