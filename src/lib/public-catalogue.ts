import "server-only";
import type { CataloguePage, Product } from "./catalogue";

export const siteUrl = "https://crowncarbonbrush.in";

function apiOrigin() {
  const configured = process.env.CATALOGUE_API_URL || process.env.NEXT_PUBLIC_API_URL;
  if (configured && /^https?:\/\//.test(configured)) return configured.replace(/\/$/, "");
  // The browser uses Vercel's /workshop rewrite; server requests go directly to the same API.
  return process.env.VERCEL || configured === "/workshop"
    ? "https://crown-carbon-api.onrender.com" : "http://127.0.0.1:8000";
}

function readPublic(path: string) {
  return fetch(apiOrigin() + "/api/" + path, {next: {revalidate: 60}, signal: AbortSignal.timeout(12000)});
}

export async function publishedBrushes(page: number): Promise<CataloguePage<Product>> {
  const response = await readPublic("products?category=carbon-brushes&page=" + page);
  if (!response.ok) throw new Error("Brush catalogue unavailable");
  const result = await response.json();
  if (!Array.isArray(result.items)) throw new Error("The catalogue API needs its pagination update");
  return result;
}

export async function publishedBrush(id: string): Promise<Product | null> {
  const response = await readPublic("products/" + encodeURIComponent(id));
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Brush details unavailable");
  const product = await response.json();
  return product.category === "carbon-brushes" ? product : null;
}

export async function publishedBrushIds(): Promise<string[]> {
  const response = await readPublic("brush-ids");
  if (!response.ok) throw new Error("Brush sitemap unavailable");
  return response.json();
}
