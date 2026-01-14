import React, {
  createContext,
  useContext,
  useEffect,
  useReducer
} from "react";

import { defaultSettings } from "../data/defaultSettings";
import { defaultSearchProviders } from "../data/defaultSearchProviders";
import { defaultTextBlocks } from "../data/defaultTextBlocks";
import { defaultVisualLinks } from "../data/defaultVisualLinks";
import { defaultVisualCategories } from "../data/defaultVisualCategories";

const AppContext = createContext(null);

const initialState = {
  initialized: false,

  settings: defaultSettings,

  searchProviders: [],
  activeSearchProviderId: null,

  textBlocks: [],

  visualLinks: [],
  visualCategories: [],

  showAddVisualLink: false,
  addVisualLinkCategoryId: null
};

function reducer(state, action) {
  switch (action.type) {
    case "INIT":
      return {
        ...state,
        ...action.payload,
        initialized: true
      };

    /* ================= SETTINGS ================= */

    case "UPDATE_SETTINGS": {
      const next = { ...state, settings: action.payload };
      save(next);
      return next;
    }

    /* ================= SEARCH ================= */

    case "UPDATE_SEARCH_PROVIDERS": {
      const next = { ...state, searchProviders: action.payload };
      save(next);
      return next;
    }

    case "SET_ACTIVE_SEARCH_PROVIDER": {
      const next = { ...state, activeSearchProviderId: action.payload };
      save(next);
      return next;
    }

    /* ================= TEXT BLOCKS ================= */

    case "UPDATE_TEXT_BLOCKS": {
      const next = { ...state, textBlocks: action.payload };
      save(next);
      return next;
    }

    /* ================= VISUAL LINKS ================= */

    case "OPEN_ADD_VISUAL_LINK":
      return {
        ...state,
        showAddVisualLink: true,
        addVisualLinkCategoryId: action.payload
      };

    case "CLOSE_ADD_VISUAL_LINK":
      return {
        ...state,
        showAddVisualLink: false,
        addVisualLinkCategoryId: null
      };

    case "ADD_VISUAL_LINK": {
      const next = {
        ...state,
        visualLinks: [...state.visualLinks, action.payload],
        showAddVisualLink: false,
        addVisualLinkCategoryId: null
      };
      save(next);
      return next;
    }

    case "UPDATE_VISUAL_LINKS": {
      const next = { ...state, visualLinks: action.payload };
      save(next);
      return next;
    }

    case "VISUAL_LINK_CLICK": {
      const next = {
        ...state,
        visualLinks: state.visualLinks.map(link =>
          link.id === action.payload
            ? { ...link, clicks: (link.clicks || 0) + 1 }
            : link
        )
      };
      save(next);
      return next;
    }

    /* ================= VISUAL CATEGORIES ================= */

    case "UPDATE_VISUAL_CATEGORIES": {
      const next = { ...state, visualCategories: action.payload };
      save(next);
      return next;
    }

    default:
      return state;
  }
}

/* ================= STORAGE ================= */

function load() {
  try {
    return JSON.parse(
      localStorage.getItem("smart-home-panel-state")
    );
  } catch {
    return null;
  }
}

function save(state) {
  localStorage.setItem(
    "smart-home-panel-state",
    JSON.stringify({
      settings: state.settings,
      searchProviders: state.searchProviders,
      activeSearchProviderId: state.activeSearchProviderId,
      textBlocks: state.textBlocks,
      visualLinks: state.visualLinks,
      visualCategories: state.visualCategories
    })
  );
}

/* ================= PROVIDER ================= */

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    const saved = load();
    const providers =
      saved?.searchProviders || defaultSearchProviders;

    dispatch({
      type: "INIT",
      payload: {
        settings: saved?.settings || defaultSettings,

        searchProviders: providers,
        activeSearchProviderId:
          saved?.activeSearchProviderId ||
          providers[0]?.id ||
          null,

        textBlocks:
          saved?.textBlocks || defaultTextBlocks,

        visualLinks:
          saved?.visualLinks || defaultVisualLinks,

        visualCategories:
          saved?.visualCategories || defaultVisualCategories
      }
    });
  }, []);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
