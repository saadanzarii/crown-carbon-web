import { getApiBaseUrl } from "./api";

export const categories = {
  "carbon-brushes": ["Carbon brushes", "कार्बन ब्रश"],
  "brush-holders": ["Brush holders", "ब्रश होल्डर"],
  "slip-rings": ["Slip rings", "स्लिप रिंग"],
  springs: ["Springs", "स्प्रिंग"],
  "custom-solution": ["Custom components", "कस्टम पार्ट्स"],
};
export type Product = {
  id: string; category: string; name: string; description: string; specifications: string;
  name_hi: string; description_hi: string; specifications_hi: string;
  published: boolean; image_url: string; revision: number;
};

export async function catalogueRequest(path: string, options: RequestInit = {}) {
  const base = getApiBaseUrl();
  if (!base) throw new Error("The catalogue API address has not been configured.");
  const res = await fetch(base + "/api/" + path, { cache: "no-store", ...options });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(typeof data.detail === "string" ? data.detail : "The catalogue request failed.");
  }
  return res.status === 204 ? null : res.json();
}
