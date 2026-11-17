import { useCallback, useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import {
  loginRequest,
  logoutRequest,
  meRequest,
} from "../services/authService";

async function readSession() {
  try {
    return { sessionUser: await meRequest(), error: null };
  } catch (error) {
    return { sessionUser: null, error };
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true until /me answers
  const [sessionError, setSessionError] = useState(null);

  const applySessionResult = useCallback(({ sessionUser, error }) => {
    if (!error) {
      setUser(sessionUser);
      setSessionError(null);
      console.info("[auth] session restored", {
        role: sessionUser.role,
        tokenTransport: "httpOnly-cookie",
      });
      return;
    }

    setUser(null);
    if (error.status === 401) {
      setSessionError(null);
      console.info("[auth] no valid browser session", { status: error.status });
    } else {
      setSessionError(error);
      console.error("[auth] session check failed", {
        status: error.status ?? null,
        message: error.message,
      });
    }
  }, []);

  const retrySession = useCallback(() => {
    setLoading(true);
    setSessionError(null);
    readSession().then((result) => {
      applySessionResult(result);
      setLoading(false);
    });
  }, [applySessionResult]);

  useEffect(() => {
    let active = true;
    readSession().then((result) => {
      if (!active) return;
      applySessionResult(result);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [applySessionResult]);

  async function login(credentials) {
    const loggedIn = await loginRequest(credentials);
    setSessionError(null);
    setUser(loggedIn);
    return loggedIn;
  }

  async function logout() {
    try {
      await logoutRequest();
    } finally {
      setUser(null);
    }
  }

  const value = {
    user,
    setUser,
    loading,
    sessionError,
    retrySession,
    login,
    logout,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
