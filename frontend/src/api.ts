import { auth, authReady } from "./firebase";

export const API_BASE = (import.meta.env.VITE_API_URL || "/api").trim().replace(/\/+$/, "");
const BASE = API_BASE;

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  await authReady;

  const current = auth.currentUser;
  if (!current) {
    if (localStorage.getItem("token") || localStorage.getItem("user")) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.reload();
    }
    throw new Error("Please sign in again");
  }

  const send = (token: string) =>
    fetch(`${BASE}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    }).catch(() => {
      throw new Error("Server se connect nahi ho paya. Ek minute baad dobara try karo.");
    });

  let res = await send(await current.getIdToken());
  if (res.status === 401) res = await send(await current.getIdToken(true));

  // Login handles its own failure, so a reload there would hide the error.
  if (res.status === 401 && path !== "/auth/session") {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    await auth.signOut();
    window.location.reload();
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Error ${res.status}`);
  }
  return res.json();
}