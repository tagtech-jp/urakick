import type { StreamingPlatform } from "@/content/members";

// Shared response type for /api/live-status.
// The status fetching itself runs server-side in the Cloudflare Pages
// Function at functions/api/live-status.ts (Kick official Public API +
// 60s shared cache). This module intentionally contains types and pure
// display helpers only so client components can import the shape without
// bundling server code.
export type LiveStatus = {
  isLive: boolean;
  platform?: StreamingPlatform;
  liveUrl?: string;
  title?: string;
  viewers?: number;
  thumbnail?: string;
  /** Kick category name; present only while live. */
  category?: string;
  /** Stream start time (ISO 8601); present only while live. */
  startedAt?: string;
};

/**
 * Viewer count to display, or null to hide it. Kick reports viewer_count=0
 * for channels that hide their count, so 0 must not be shown as "0人".
 */
export function visibleViewers(status: LiveStatus): number | null {
  return status.viewers !== undefined && status.viewers > 0
    ? status.viewers
    : null;
}

/**
 * Elapsed stream time as a short Japanese label (e.g. "45分", "2時間5分"),
 * or null when the start time is missing/invalid/in the future.
 */
export function formatElapsed(
  startedAt: string | undefined,
  nowMs: number,
): string | null {
  if (!startedAt) return null;
  const startMs = Date.parse(startedAt);
  if (!Number.isFinite(startMs)) return null;
  const diffMin = Math.floor((nowMs - startMs) / 60_000);
  if (diffMin < 0) return null;
  if (diffMin < 60) return `${diffMin}分`;
  const hours = Math.floor(diffMin / 60);
  const minutes = diffMin % 60;
  if (hours < 24) return `${hours}時間${minutes}分`;
  const days = Math.floor(hours / 24);
  return `${days}日${hours % 24}時間`;
}
