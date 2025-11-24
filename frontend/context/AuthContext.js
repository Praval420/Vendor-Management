// frontend/context/AuthContext.js
"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import apiClient from "../lib/apiClient";
import {
  setTokens as storeTokensLocal,
  setUser as storeUserLocal,
  clearTokens as clearTokensLocal,
  getAccessToken as getAccessTokenLocal,
  getUser as getUserLocal,
} from "../lib/tokenStore";

const AuthContext = createContext({
  user: null,
  loading: true,
  login: async () => {},
  logout: async () => {},
  register: async () => {},
  refresh: async () => {},
  isAuthenticated: false
});

export function AuthProvider({ children }) {
  // start with null user on server — we only load from localStorage on the client
  const [user, setUserState] = useState(null);
  const [loading, setLoading] = useState(true);

  // client-only initialization
  useEffect(() => {
    let mounted = true;
    async function init() {
      // guard: only run in browser
      if (typeof window === "undefined") {
        if (mounted) setLoading(false);
        return;
      }

      try {
        // if there is an access token, validate it by calling /auth/me
        const token = getAccessTokenLocal();
        if (!token) {
          if (mounted) {
            setUserState(null);
            setLoading(false);
          }
          return;
        }

        // call backend to get profile (apiClient will attach access token)
        const profile = await apiClient("/auth/me", { method: "GET" });
        if (mounted) {
          setUserState(profile);
          storeUserLocal(profile);
        }
      } catch (err) {
        // token invalid or network failure -> clear tokens
        clearTokensLocal();
        if (mounted) setUserState(null);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    init();
    return () => { mounted = false; };
  }, []);

  // login: uses fetch directly (so caller gets immediate error details)
  async function login(email, password) {
    // only run in browser
    if (typeof window === "undefined") throw new Error("login must be called from the browser");

    const resp = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1"}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!resp.ok) {
      const txt = await resp.text().catch(() => "");
      throw new Error(txt || `Login failed: ${resp.status}`);
    }

    const json = await resp.json();
    // persist tokens & user safely
    storeTokensLocal({ accessToken: json.accessToken, refreshToken: json.refreshToken });
    storeUserLocal(json.user);
    setUserState(json.user);
    if (json.user?.vendorId) {
      try { localStorage.setItem("vendorId", json.user.vendorId); } catch {}
    }
    return json.user;
  }

  // register -> auto-login (calls login which handles localStorage)
  async function register({ name, email, password, role, vendorId }) {
    if (typeof window === "undefined") throw new Error("register must be called from the browser");

    const resp = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1"}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role, vendorId }),
    });

    if (!resp.ok) {
      const txt = await resp.text().catch(() => "");
      throw new Error(txt || `Register failed: ${resp.status}`);
    }

    // auto-login after register
    return login(email, password);
  }

  async function logout() {
    if (typeof window === "undefined") {
      // nothing to do on server
      setUserState(null);
      return;
    }
    try {
      const refreshToken = localStorage.getItem("refreshToken");
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1"}/auth/logout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });
    } catch (e) {
      // ignore network errors
    } finally {
      clearTokensLocal();
      setUserState(null);
      try { localStorage.removeItem("vendorId"); } catch {}
    }
  }

  // refresh: uses refresh token from localStorage (browser only)
  async function refresh() {
    if (typeof window === "undefined") throw new Error("refresh must be called from the browser");
    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) throw new Error("no refresh token");
    const resp = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1"}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    if (!resp.ok) {
      clearTokensLocal();
      throw new Error("refresh failed");
    }
    const json = await resp.json();
    storeTokensLocal({ accessToken: json.accessToken, refreshToken: json.refreshToken });
    return json;
  }

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      login,
      logout,
      register,
      refresh,
      isAuthenticated: !!user
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
