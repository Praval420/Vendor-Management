// frontend/src/lib/apiClient.js
// Small wrapper around fetch to attach access token and handle refresh on 401.
import { getAccessToken, getRefreshToken, setAccessToken, clearTokens } from './tokenStore';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

async function callRefresh(refreshToken) {
  const res = await fetch(`${API}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken })
  });
  if (!res.ok) throw new Error('refresh failed');
  return res.json();
}

/**
 * apiClient(url, options) -> returns fetch response (json if ok)
 */
export default async function apiClient(path, opts = {}) {
  const url = path.startsWith('http') ? path : `${API}${path.startsWith('/') ? '' : '/'}${path}`;
  const headers = new Headers(opts.headers || {});
  const token = getAccessToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (!headers.has('Content-Type') && !(opts.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  let res = await fetch(url, { ...opts, headers, credentials: opts.credentials ?? 'same-origin' });

  // if 401 try refresh once
  if (res.status === 401) {
    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      // no way to refresh
      throw new Error('unauthenticated');
    }
    try {
      const tokens = await callRefresh(refreshToken);
      setAccessToken(tokens.accessToken);
      // retry original request with new access token
      const headers2 = new Headers(opts.headers || {});
      headers2.set('Authorization', `Bearer ${tokens.accessToken}`);
      if (!headers2.has('Content-Type') && !(opts.body instanceof FormData)) {
        headers2.set('Content-Type', 'application/json');
      }
      res = await fetch(url, { ...opts, headers: headers2, credentials: opts.credentials ?? 'same-origin' });
    } catch (err) {
      // refresh failed -> clear tokens & bubble up
      clearTokens();
      throw new Error('unauthenticated');
    }
  }

  // if JSON return json, else return response object
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const json = await res.json();
    if (!res.ok) {
      const message = json?.error || json?.message || `API error ${res.status}`;
      const e = new Error(message);
      e.status = res.status;
      e.body = json;
      throw e;
    }
    return json;
  }

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    const e = new Error(text || `API error ${res.status}`);
    e.status = res.status;
    throw e;
  }

  return res;
}
