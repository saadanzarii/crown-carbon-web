import type React from "react";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://crowncarbonbrush.in"),
  title: "Crown Carbon Brushes | High-Quality Brushes That Protect Your Armature",
  description: "25+ years of precision manufacturing. Crafted with high-quality carbon grades to prevent spark damage, ensure smooth operation, and protect your motor armatures across India.",
  keywords: [
    "industrial carbon brushes",
    "armature protection carbon brush",
    "rotor safe carbon brushes",
    "carbon brush manufacturer mumbai",
    "copper shunt carbon brushes",
    "slip ring carbon brushes",
    "crown carbon brush",
  ],
  // 
  openGraph: {
    title: "Crown Carbon Brushes | High-Quality Brushes That Protect Your Armature",
    description: "25+ years of precision manufacturing. Crafted with high-quality carbon grades to prevent spark damage, ensure smooth operation, and protect your motor armatures across India.",
    siteName: "Crown Carbon Brushes",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Crown Carbon Brushes",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Crown Carbon Brushes | High-Quality Brushes That Protect Your Armature",
    description: "25+ years of precision manufacturing. Crafted with high-quality carbon grades to prevent spark damage, ensure smooth operation, and protect your motor armatures across India.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-48.png", type: "image/png", sizes: "48x48" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
