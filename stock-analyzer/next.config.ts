import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static HTML export — perfect for free hosting on
  // Vercel, Netlify, Cloudflare Pages, GitHub Pages.
  // App ini 100% client-side (no API routes needed).
  output: "export",
  images: {
    unoptimized: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
};

export default nextConfig;
