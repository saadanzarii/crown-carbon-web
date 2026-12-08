import type { NextConfig } from "next";

const extraPatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [];

if (process.env.NEXT_PUBLIC_API_URL) {
  try {
    const parsed = new URL(process.env.NEXT_PUBLIC_API_URL);
    extraPatterns.push({
      protocol: parsed.protocol.replace(":", "") as "http" | "https",
      hostname: parsed.hostname,
      port: parsed.port || undefined,
    });
  } catch {
    // Ignore malformed NEXT_PUBLIC_API_URL during config evaluation
  }
}

const nextConfig: NextConfig = {
  ...(process.env.VERCEL === "1" && !process.env.NEXT_PUBLIC_API_URL && {
    env: { NEXT_PUBLIC_API_URL: "/workshop" },
  }),
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "8000",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "8000",
      },
      ...extraPatterns,
    ],
  },
};

export default nextConfig;
