import { useEffect, useState } from "react";
import api from "../api/axiosInstance";
import { AuthContext } from "./authContext";

const TOKEN_KEY = "sweetbite_token";
const USER_KEY = "sweetbite_user";

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => readStoredUser());
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));
  const [justLoggedOut, setJustLoggedOut] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const verifySession = async () => {
      const storedToken = localStorage.getItem(TOKEN_KEY);
      if (!storedToken) {
        if (isMounted) setLoading(false);
        return;
      }

      try {
        const res = await api.get("/api/auth/profile");
        if (isMounted) {
          setUser(res.data);
          localStorage.setItem(USER_KEY, JSON.stringify(res.data));
        }
      } catch (err) {
        if (isMounted && (err.response?.status === 401 || err.response?.status === 403)) {
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(USER_KEY);
          setToken(null);
          setUser(null);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    verifySession();
    return () => {
      isMounted = false;
    };
  }, []);

  const persistAuth = (authData) => {
    localStorage.setItem(TOKEN_KEY, authData.token);
    localStorage.setItem(USER_KEY, JSON.stringify(authData.user));
    setJustLoggedOut(false);
    setToken(authData.token);
    setUser(authData.user);
  };

  const login = async (email, password) => {
    const res = await api.post("/api/auth/login", { email, password });
    persistAuth(res.data);
    return res.data;
  };

  const register = async (name, email, password, role = "user") => {
    const res = await api.post("/api/auth/register", { name, email, password, role });
    persistAuth(res.data);
    return res.data;
  };

  const updateUser = (updates) => {
    setUser((prev) => {
      if (!prev) return prev;
      const nextUser = { ...prev, ...updates };
      localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
      return nextUser;
    });
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setJustLoggedOut(true);
    setToken(null);
    setUser(null);
  };

  const clearJustLoggedOut = () => setJustLoggedOut(false);

  const value = {
    user,
    token,
    loading,
    justLoggedOut,
    clearJustLoggedOut,
    isAuthenticated: Boolean(user && token),
    isAdmin: user?.role === "admin",
    login,
    register,
    updateUser,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
