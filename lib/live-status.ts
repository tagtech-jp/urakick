import type { StreamingPlatform } from "@/content/members";

// Shared response type for /api/live-status.
// The status fetching itself runs server-side in the Cloudflare Pages
// Function at functions/api/live-status.ts (Kick official Public API +
// 60s shared cache). This module intentionally contains types only so
// client components can import the shape without bundling server code.
export type LiveStatus = {
  isLive: boolean;
  platform?: StreamingPlatform;
  liveUrl?: string;
  title?: string;
  viewers?: number;
  thumbnail?: string;
};
