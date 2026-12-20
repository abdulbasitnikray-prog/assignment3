const BASE = import.meta.env.VITE_API_URL || '/api';
let token = null;
try { token = sessionStorage.getItem('np_token'); } catch { /* storage unavailable */ }

export function setToken(t) {
  token = t;
  try { t ? sessionStorage.setItem('np_token', t) : sessionStorage.removeItem('np_token'); } catch { /* ignore */ }
}
export const hasToken = () => Boolean(token);

/** Fetch wrapper: JSON in/out, bearer token, errors carry status + field messages. */
export async function api(method, path, body, signal) {
  let res;
  try {
    res = await fetch(BASE + path, {
      method, signal,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    throw Object.assign(new Error('Cannot reach the server. Is the API running?'), { errors: {} });
  }
  let data = {};
  try { data = await res.json(); } catch { /* empty body */ }
  if (!res.ok) throw Object.assign(new Error(data.error || `Request failed (${res.status})`), { status: res.status, errors: data.errors || {} });
  return data;
}
export const errorText = e => Object.values(e.errors || {}).join(' ') || e.message;
