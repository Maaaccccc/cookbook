// The pairing token lives in the browser. It is set once per device and kept until you clear site data or revoke the device.
const KEY = "cookbook_token";
export const AUTH_EVENT = "cookbook-auth-expired";

let memory: string | null = null; // fallback if storage is blocked (private tabs)

export function getToken(): string | null {
  try { return localStorage.getItem(KEY) ?? memory; } catch { return memory; }
}
export function setToken(t: string) {
  memory = t;
  try { localStorage.setItem(KEY, t); } catch { /* storage unavailable */ }
}
export function clearToken() {
  memory = null;
  try { localStorage.removeItem(KEY); } catch { /* storage unavailable */ }
}
