import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cloudflare Pages migration: static export. The only dynamic endpoint
  // (/api/live-status) is served by Pages Functions (functions/api/live-status.ts).
  output: "export",
  images: {
    // next/image optimization is unavailable with static export; serve originals.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "unavatar.io",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
        pathname: "/**",
      },
    ],
  },
  turbopack: {
    rules: {
      // Import .mdx content as raw text so /rules is baked in at build
      // time (see lib/rules.ts) instead of read from the filesystem.
      "*.mdx": {
        loaders: ["raw-loader"],
        as: "*.js",
      },
    },
  },
};

export default nextConfig;
