// src/app/reducer.js

export function appReducer(state, action) {
  switch (action.type) {
    case "INIT_APP":
      return {
        ...state,
        ...action.payload,
        initialized: true
      };

    case "SET_ACTIVE_SEARCH_PROVIDER":
      return {
        ...state,
        searchProviders: state.searchProviders.map(p => ({
          ...p,
          enabled: p.id === action.payload
        }))
      };

    case "UPDATE_SEARCH_PROVIDERS":
      return {
        ...state,
        searchProviders: action.payload
      };

    case "UPDATE_SETTINGS":
      return {
        ...state,
        settings: {
          ...state.settings,
          ...action.payload
        }
      };

    default:
      return state;
  }
}
