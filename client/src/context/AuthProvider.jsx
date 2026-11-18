import { useCallback, useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import {
  loginRequest,
  logoutRequest,
  meRequest,
} from "../services/authService";

import { getToken, setToken, clearToken } from "../services/api";

async function readSession() {
  try {
    return { sessionUser: await meRequest(), error: null };
  } catch (error) {
    return { sessionUser: null, error };
  }
}
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On page load: only check the server if a token exists. No token means logged out.
  useEffect(() => {
    async function checkSession() {
      if (!getToken()) {
        setLoading(false);
        return;
      }
      try {
        setUser(await meRequest());
      } catch {
        clearToken();
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    checkSession();
  }, []);

  // Any request that gets a 401 ends the session everywhere in the app
  useEffect(() => {
    const onExpired = () => setUser(null);
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, []);

  async function login(credentials) {
    const { token, user: loggedIn } = await loginRequest(credentials);
    setToken(token);
    setUser(loggedIn);
    return loggedIn;
  }

  function logout() {
    clearToken();
    setUser(null);
  }

  const value = { user, setUser, loading, login, logout };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}