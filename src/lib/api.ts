import { quoteAttribution } from "./lead-source";

export interface MediaAsset {
  id: number;
  section: "product" | "hero" | "about" | string;
  slot_key: string;
  title: string;
  alt_text: string;
  storage_backend: string;
  storage_key: string;
  url: string;
  mime_type: string;
  size_bytes: number;
  sort_order: number;
  updated_at: string;
}

export interface InquiryPayload {
  name: string;
  company: string;
  email: string;
  phone: string;
  category: string;
  message: string;
}

export interface InquiryResult {
  ok: boolean;
  status: number;
  message?: string;
  error?: string;
}

/**
 * Resolve the FastAPI base URL.
 * - Uses NEXT_PUBLIC_API_URL when explicitly set.
 * - On localhost/127.0.0.1 in the browser without an explicit env var,
 *   attempts local FastAPI at http://localhost:8000.
 */
export function getApiBaseUrl(): string | null {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/$/, "");
  if (configured) {
    return configured;
  }
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") {
      return "http://localhost:8000";
    }
  }
  return null;
}

/**
 * Next.js 15's built-in image optimizer blocks loopback/private IPs on the server.
 * Bypass optimization for localhost backend URLs while keeping optimization for CDN/local static assets.
 */
export function shouldBypassImageOptimization(src: string): boolean {
  if (!src.startsWith("http://") && !src.startsWith("https://")) {
    return false;
  }
  try {
    const { hostname } = new URL(src);
    return hostname === "localhost" || hostname === "127.0.0.1";
  } catch {
    return false;
  }
}

export async function fetchSiteMedia(signal?: AbortSignal): Promise<MediaAsset[]> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    return [];
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  const onParentAbort = () => controller.abort();
  signal?.addEventListener("abort", onParentAbort);

  try {
    const response = await fetch(`${baseUrl}/api/media?section=hero&slot_key=hero-1`, {
      method: "GET",
      signal: controller.signal,
      cache: "no-store",
    });
    if (!response.ok) {
      return [];
    }
    const data = await response.json();
    return Array.isArray(data) ? (data as MediaAsset[]) : [];
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", onParentAbort);
  }
}

async function parseJsonSafe(response: Response): Promise<Record<string, unknown>> {
  try {
    return (await response.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}

function extractErrorMessage(body: Record<string, unknown>): string | undefined {
  if (typeof body.error === "string" && body.error) {
    return body.error;
  }
  if (typeof body.detail === "string" && body.detail) {
    return body.detail;
  }
  if (Array.isArray(body.detail) && body.detail.length > 0) {
    const first = body.detail[0] as { msg?: unknown };
    if (typeof first?.msg === "string") {
      return first.msg;
    }
  }
  return undefined;
}

export async function submitInquiry(payload: InquiryPayload): Promise<InquiryResult> {
  const explicitBase = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/$/, "");
  const inferredBase = getApiBaseUrl();
  const attribution = quoteAttribution();

  if (inferredBase) {
    try {
      const response = await fetch(`${inferredBase}/api/inquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({...payload, attribution}),
      });
      const body = await parseJsonSafe(response);
      if (response.ok) {
        return {
          ok: true,
          status: response.status,
          message: typeof body.message === "string" ? body.message : undefined,
        };
      }
      return {
        ok: false,
        status: response.status,
        error: extractErrorMessage(body),
      };
    } catch {
      // If NEXT_PUBLIC_API_URL was explicitly set, surface failure instead of silently hitting a different endpoint.
      if (explicitBase) {
        return {
          ok: false,
          status: 0,
          error: "Could not reach the backend server. Please verify the API is running.",
        };
      }
    }
  }

  // Fallback to Next.js /api/contact route if FastAPI is not configured/running locally
  try {
    const formattedMessage = `[Category: ${payload.category.toUpperCase()}]\n\n${payload.message}`;
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: payload.name,
        company: payload.company,
        email: payload.email,
        phone: payload.phone,
        category: payload.category,
        message: formattedMessage,
        attribution,
      }),
    });
    const body = await parseJsonSafe(response);
    if (response.ok) {
      return {
        ok: true,
        status: response.status,
        message: typeof body.message === "string" ? body.message : undefined,
      };
    }
    return {
      ok: false,
      status: response.status,
      error: extractErrorMessage(body),
    };
  } catch {
    return {
      ok: false,
      status: 0,
    };
  }
}
