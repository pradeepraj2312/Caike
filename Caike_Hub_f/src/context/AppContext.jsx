import { useCallback, useEffect, useMemo, useReducer } from "react";
import { AppContext } from "./AppContextValue";

const TOKEN_KEY = "caike_token";
const USER_KEY = "caike_user";

const initialState = {
  token: localStorage.getItem(TOKEN_KEY) || "",
  user: JSON.parse(localStorage.getItem(USER_KEY) || "null"),
  cartCount: 0,
  notifications: [],
};

function reducer(state, action) {
  switch (action.type) {
    case "LOGIN":
      return { ...state, token: action.payload.token, user: action.payload.user };
    case "LOGOUT":
      return { ...state, token: "", user: null, cartCount: 0 };
    case "SET_CART_COUNT":
      return { ...state, cartCount: action.payload };
    case "PUSH_NOTIFICATION":
      return { ...state, notifications: [action.payload, ...state.notifications].slice(0, 4) };
    case "REMOVE_NOTIFICATION":
      return {
        ...state,
        notifications: state.notifications.filter((item) => item.id !== action.payload),
      };
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    if (state.token) {
      localStorage.setItem(TOKEN_KEY, state.token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  }, [state.token]);

  useEffect(() => {
    if (state.user) {
      localStorage.setItem(USER_KEY, JSON.stringify(state.user));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  }, [state.user]);

  const login = useCallback((payload) => dispatch({ type: "LOGIN", payload }), []);
  const logout = useCallback(() => dispatch({ type: "LOGOUT" }), []);
  const setCartCount = useCallback((payload) => dispatch({ type: "SET_CART_COUNT", payload }), []);
  const notify = useCallback((message, level = "info") => {
    const id = `${Date.now()}_${Math.random().toString(16).slice(2)}`;
    dispatch({ type: "PUSH_NOTIFICATION", payload: { id, message, level } });
    setTimeout(() => {
      dispatch({ type: "REMOVE_NOTIFICATION", payload: id });
    }, 3200);
  }, []);
  const dismissNotification = useCallback(
    (id) => dispatch({ type: "REMOVE_NOTIFICATION", payload: id }),
    []
  );

  const value = useMemo(
    () => ({ ...state, login, logout, setCartCount, notify, dismissNotification }),
    [state, login, logout, setCartCount, notify, dismissNotification]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
