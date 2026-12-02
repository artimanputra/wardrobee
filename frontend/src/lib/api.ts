const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export interface User {
  id: string;
  full_name: string;
  email: string;
}

/** Error from the API. `fields` maps request field names to messages. */
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

interface ValidationIssue {
  loc: (string | number)[];
  msg: string;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      credentials: "include", // send and receive the session cookie
      // File uploads (FormData) set their own multipart Content-Type.
      headers: init.body instanceof FormData ? init.headers : { "Content-Type": "application/json", ...init.headers },
    });
  } catch {
    throw new ApiError("Can't reach the server. Please try again in a moment.", 0);
  }

  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (res.ok) return data as T;

  const detail = data?.detail;
  if (Array.isArray(detail)) {
    // FastAPI validation errors: [{ loc: ["body", "email"], msg: "..." }]
    const fields: Record<string, string> = {};
    for (const issue of detail as ValidationIssue[]) {
      fields[String(issue.loc.at(-1))] = issue.msg.replace(/^Value error, /, "");
    }
    throw new ApiError("Please check the highlighted fields.", res.status, fields);
  }
  throw new ApiError(typeof detail === "string" ? detail : "Something went wrong. Please try again.", res.status);
}

export const api = {
  signup: (body: {
    full_name: string;
    email: string;
    password: string;
    accept_terms: boolean;
    newsletter_opt_in: boolean;
  }) => request<User>("/api/auth/signup", { method: "POST", body: JSON.stringify(body) }),

  login: (body: { email: string; password: string; remember_me: boolean }) =>
    request<User>("/api/auth/login", { method: "POST", body: JSON.stringify(body) }),

  logout: () => request<void>("/api/auth/logout", { method: "POST" }),

  me: () => request<User>("/api/auth/me"),

  getPreferences: () => request<Preferences>("/api/preferences"),

  savePreferences: (body: PreferencesInput) =>
    request<Preferences>("/api/preferences", { method: "PUT", body: JSON.stringify(body) }),

  itemOptions: () => request<ItemOptions>("/api/items/options"),

  uploadItemPhoto: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return request<UploadedPhoto>("/api/items/uploads", { method: "POST", body: form });
  },

  createItem: (body: ItemInput) => request<Item>("/api/items", { method: "POST", body: JSON.stringify(body) }),

  listItems: () => request<Item[]>("/api/items"),

  getItem: (id: string) => request<Item>(`/api/items/${id}`),

  updateItem: (id: string, body: ItemUpdate) =>
    request<Item>(`/api/items/${id}`, { method: "PATCH", body: JSON.stringify(body) }),

  deleteItem: (id: string) => request<void>(`/api/items/${id}`, { method: "DELETE" }),

  generateOutfits: (body: GenerateInput) =>
    request<Generation>("/api/outfits/generate", { method: "POST", body: JSON.stringify(body) }),

  getGeneration: (id: string) => request<Generation>(`/api/outfits/generations/${id}`),

  regenerateOutfit: (id: string) => request<Generation>(`/api/outfits/${id}/regenerate`, { method: "POST" }),

  listOutfits: (params: { saved?: boolean; favourites?: boolean } = {}) =>
    request<Outfit[]>(`/api/outfits?${new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]))}`),

  getOutfit: (id: string) => request<Outfit>(`/api/outfits/${id}`),

  createOutfit: (body: { name: string; occasion: string; wardrobe_item_ids: string[] }) =>
    request<Outfit>("/api/outfits", { method: "POST", body: JSON.stringify(body) }),

  updateOutfit: (id: string, body: { name?: string; occasion?: string; is_saved?: boolean; is_favourite?: boolean }) =>
    request<Outfit>(`/api/outfits/${id}`, { method: "PATCH", body: JSON.stringify(body) }),

  replaceOutfitItems: (id: string, wardrobe_item_ids: string[]) =>
    request<Outfit>(`/api/outfits/${id}/items`, { method: "PATCH", body: JSON.stringify({ wardrobe_item_ids }) }),

  deleteOutfit: (id: string) => request<void>(`/api/outfits/${id}`, { method: "DELETE" }),

  listPlans: (start: string, end: string) => request<Plan[]>(`/api/plans?start=${start}&end=${end}`),

  nextPlan: (today: string) => request<Plan | null>(`/api/plans/next?today=${today}`),

  createPlan: (body: { outfit_id: string; plan_date: string; event_name?: string | null; event_time?: string | null }) =>
    request<Plan>("/api/plans", { method: "POST", body: JSON.stringify(body) }),

  updatePlan: (id: string, body: Partial<{ outfit_id: string; plan_date: string; event_name: string | null; event_time: string | null; is_worn: boolean }>) =>
    request<Plan>(`/api/plans/${id}`, { method: "PATCH", body: JSON.stringify(body) }),

  deletePlan: (id: string) => request<void>(`/api/plans/${id}`, { method: "DELETE" }),

  getProfile: () => request<Profile>("/api/profile"),

  updateProfile: (body: Partial<{ full_name: string; email: string; location: string | null; newsletter_opt_in: boolean }>) =>
    request<Profile>("/api/profile", { method: "PATCH", body: JSON.stringify(body) }),

  changePassword: (current_password: string, new_password: string) =>
    request<void>("/api/profile/password", { method: "POST", body: JSON.stringify({ current_password, new_password }) }),

  deleteAccount: (password: string) =>
    request<void>("/api/profile/delete", { method: "POST", body: JSON.stringify({ password }) }),

  /** Downloads everything stored about the user as a JSON file. */
  exportData: async () => {
    const res = await fetch(`${API_URL}/api/profile/export`, { credentials: "include" });
    if (!res.ok) throw new ApiError("Couldn’t prepare your data. Please try again.", res.status);
    const url = URL.createObjectURL(await res.blob());
    const a = Object.assign(document.createElement("a"), { href: url, download: "wardrobee-data.json" });
    a.click();
    URL.revokeObjectURL(url);
  },
};

/** Turns an API path such as an outfit piece's image_url into a full URL. */
export const apiUrl = (path: string) => `${API_URL}${path}`;

export interface GenerateInput {
  occasion: string;
  event_name?: string | null;
  event_date?: string | null;
  preferred_style?: string | null;
  dress_code?: string | null;
  weather?: string | null;
}

export interface OutfitPiece {
  wardrobe_item_id: string;
  item_role: string;
  position: number;
  name: string;
  category: string;
  subcategory: string | null;
  colours: Colour[];
  image_url: string;
}

export interface Outfit {
  id: string;
  generation_id: string | null;
  name: string;
  occasion: string;
  description: string;
  why_it_works: string;
  score: number;
  is_saved: boolean;
  is_favourite: boolean;
  created_at: string;
  updated_at: string;
  items: OutfitPiece[];
}

export interface Generation extends Required<GenerateInput> {
  id: string;
  status: "pending" | "completed" | "failed";
  created_at: string;
  outfits: Outfit[];
}

/** Image URLs are auth-checked by the API, so they work in <img> thanks to the session cookie. */
export const uploadPreviewUrl = (uploadId: string) => `${API_URL}/api/items/uploads/${uploadId}`;
/** Pass `version` (the item's updated_at) so a replaced photo isn't served from cache. */
export const itemImageUrl = (itemId: string, version?: string) =>
  `${API_URL}/api/items/${itemId}/image${version ? `?v=${encodeURIComponent(version)}` : ""}`;

export interface Colour {
  name: string;
  hex: string;
}

export interface ItemOptions {
  categories: { name: string; subcategories: string[] }[];
  seasons: string[];
  colours: Colour[];
  occasions: string[];
  item_count: number;
}

export interface UploadedPhoto {
  upload_id: string;
  width: number;
  height: number;
}

export interface ItemInput {
  upload_id: string;
  name: string;
  category: string;
  subcategory: string | null;
  colours: Colour[];
  season: string;
  occasions: string[];
  brand: string | null;
  rotation: 0 | 90 | 180 | 270;
  crop: { x: number; y: number; width: number; height: number } | null;
}

export interface Item extends Omit<ItemInput, "upload_id" | "rotation" | "crop"> {
  id: string;
  is_favourite: boolean;
  created_at: string;
  updated_at: string;
}

export type ItemUpdate = Partial<Omit<ItemInput, "rotation" | "crop">> & { is_favourite?: boolean };

export interface PreferencesInput {
  styles: string[];
  colours: string[];
  occasions: string[];
  top_size: string | null;
  bottom_size: string | null;
  shoe_size: string | null;
  height_cm: number | null;
  fit: string | null;
  /** True on the final step. */
  complete?: boolean;
}

export interface Preferences extends Omit<PreferencesInput, "complete"> {
  completed_at: string | null;
}

export interface Plan {
  id: string;
  plan_date: string; // YYYY-MM-DD
  event_name: string | null;
  event_time: string | null; // HH:MM:SS
  is_worn: boolean;
  outfit: Outfit;
}

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  location: string | null;
  newsletter_opt_in: boolean;
  created_at: string;
  stats: { pieces: number; saved_outfits: number; favourite_outfits: number };
}
