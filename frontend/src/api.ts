import { AUTH_EVENT, clearToken, getToken } from "./auth";

export type Note = { id: number; body: string; created_at: string };
export type Recipe = {
  id: number; title: string; description: string; servings: number;
  prep_minutes: number; cook_minutes: number; rating: number;
  tags: string[]; ingredients: string[]; steps: string[];
  photo: string | null; notes: Note[]; updated_at: string;
};
export type RecipeInput = Omit<Recipe, "id" | "photo" | "notes" | "updated_at">;

export type ShoppingItem = { id: number; text: string; checked: boolean; recipe_id: number | null; recipe_title: string };

export type PantryItem = { id: number; name: string };
export type Price = { id: number; name: string; amount: number; unit: string; price: number; source: string; note: string };
export type PriceInput = Omit<Price, "id">;

// Empty in local dev (Vite proxies /api). On GitHub Pages it is the backend URL, e.g. https://test-api.example.com/cookbook
const API = ((import.meta.env.VITE_API_URL as string | undefined) ?? "").replace(/\/+$/, "") + "/api";

async function call(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const r = await fetch(API + path, { ...init, headers });
  if (r.status === 401) {
    clearToken();
    window.dispatchEvent(new Event(AUTH_EVENT)); // App shows the pairing screen
    throw new Error("This device isn't paired");
  }
  return r;
}

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await call(path, init);
  if (!r.ok) throw new Error((await r.text()) || r.statusText);
  return r.status === 204 ? (undefined as T) : r.json();
}
const json = (method: string, body: unknown): RequestInit => ({
  method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
});

export const api = {
  pair: async (code: string, name: string): Promise<string> => {
    const r = await fetch(API + "/auth/pair", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, name }) });
    if (!r.ok) {
      const e = await r.json().catch(() => null);
      throw new Error(e?.detail ?? "Couldn't pair this device");
    }
    return (await r.json()).token;
  },
  pairingCode: () => req<{ code: string; expires_in: number }>("/auth/pairing-code", { method: "POST" }),
  version: () => req<{ v: string }>("/version"),
  list: () => req<Recipe[]>("/recipes"),
  get: (id: number | string) => req<Recipe>(`/recipes/${id}`),
  create: (d: RecipeInput) => req<Recipe>("/recipes", json("POST", d)),
  update: (id: number | string, d: RecipeInput) => req<Recipe>(`/recipes/${id}`, json("PUT", d)),
  remove: (id: number) => req<void>(`/recipes/${id}`, { method: "DELETE" }),
  photo: (id: number, file: File) => {
    const f = new FormData();
    f.append("file", file);
    return req<Recipe>(`/recipes/${id}/photo`, { method: "POST", body: f });
  },
  addNote: (id: number, body: string) => req<Recipe>(`/recipes/${id}/notes`, json("POST", { body })),
  delNote: (id: number) => req<Recipe>(`/notes/${id}`, { method: "DELETE" }),
  shopping: () => req<ShoppingItem[]>("/shopping"),
  shopAdd: (recipe_id: number | null, recipe_title: string, lines: string[]) =>
    req<ShoppingItem[]>("/shopping", json("POST", { recipe_id, recipe_title, lines })),
  shopCheck: (id: number, checked: boolean) => req<ShoppingItem>(`/shopping/${id}`, json("PATCH", { checked })),
  shopClear: (checkedOnly: boolean) => req<void>(`/shopping?checked_only=${checkedOnly}`, { method: "DELETE" }),
  pantry: () => req<PantryItem[]>("/pantry"),
  pantryAdd: (names: string[]) => req<PantryItem[]>("/pantry", json("POST", { names })),
  pantryRemove: (id: number) => req<PantryItem[]>(`/pantry/${id}`, { method: "DELETE" }),
  pantryClear: () => req<void>("/pantry", { method: "DELETE" }),
  prices: () => req<Price[]>("/prices"),
  priceAdd: (d: PriceInput) => req<Price>("/prices", json("POST", d)),
  priceUpdate: (id: number, d: PriceInput) => req<Price>(`/prices/${id}`, json("PUT", d)),
  priceRemove: (id: number) => req<void>(`/prices/${id}`, { method: "DELETE" }),
};

// <img> and CSS backgrounds can't send the token header, so photos are fetched and shown as blob URLs.
export async function fetchPhoto(name: string, thumb: boolean): Promise<string> {
  const r = await call(`/photos/${encodeURIComponent(name)}${thumb ? "?thumb=true" : ""}`);
  if (!r.ok) throw new Error("Photo not available");
  return URL.createObjectURL(await r.blob());
}
