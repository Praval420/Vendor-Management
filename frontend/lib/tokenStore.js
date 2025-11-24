// frontend/lib/tokenStore.js
const ACCESS_KEY = "accessToken";
const REFRESH_KEY = "refreshToken";
const USER_KEY = "authUser";

function safeSet(key, value) {
  if (typeof window === "undefined") return;
  try { localStorage.setItem(key, value); } catch {}
}

function safeGet(key) {
  if (typeof window === "undefined") return null;
  try { return localStorage.getItem(key); } catch { return null; }
}

function safeRemove(key) {
  if (typeof window === "undefined") return;
  try { localStorage.removeItem(key); } catch {}
}

export function setTokens({ accessToken, refreshToken }) {
  if (accessToken) safeSet(ACCESS_KEY, accessToken);
  if (refreshToken) safeSet(REFRESH_KEY, refreshToken);
}

export function setAccessToken(token) { safeSet(ACCESS_KEY, token); }
export function getAccessToken() { return safeGet(ACCESS_KEY); }
export function getRefreshToken() { return safeGet(REFRESH_KEY); }

export function clearTokens() {
  safeRemove(ACCESS_KEY);
  safeRemove(REFRESH_KEY);
  safeRemove(USER_KEY);
}

export function setUser(user) {
  if (!user) return;
  safeSet(USER_KEY, JSON.stringify(user));
}

export function getUser() {
  const s = safeGet(USER_KEY);
  if (!s) return null;
  try { return JSON.parse(s); } catch { return null; }
}
