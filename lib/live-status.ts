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
 * Split dynamic Japanese text (e.g. a stream title) into keep-together
 * chunks at word boundaries, so narrow columns never break mid-phrase.
 * Uses Intl.Segmenter instead of BudouX to keep the client bundle light;
 * render chunks as nowrap spans joined by <wbr>.
 */
export function jpKeepChunks(text: string, maxLen = 10): string[] {
  if (
    !/[ぁ-んァ-ヶ一-龠]/.test(text) ||
    typeof Intl === "undefined" ||
    !("Segmenter" in Intl)
  ) {
    return [text];
  }
  const segmenter = new Intl.Segmenter("ja", { granularity: "word" });
  const chunks: string[] = [];
  for (const { segment } of segmenter.segment(text)) {
    const last = chunks[chunks.length - 1];
    const particleStart =
      /^[はがをにへとでもやの、。ーゃゅょぁぃぅぇぉっ！？」』）】…]/.test(segment);
    const mergeShort =
      last !== undefined &&
      last.length < 4 &&
      last.length + segment.length <= 7 &&
      !/[、。！？\s]$/.test(last) &&
      !/^[【「『（]/.test(segment);
    if (last !== undefined && (particleStart || mergeShort)) {
      chunks[chunks.length - 1] += segment;
    } else {
      chunks.push(segment);
    }
  }
  const out: string[] = [];
  for (const chunk of chunks) {
    if (chunk.length <= maxLen) {
      out.push(chunk);
    } else {
      // Over-long unbreakable unit (URL / long katakana run): hard-split
      // so it can still wrap instead of clipping in a narrow column.
      for (let i = 0; i < chunk.length; i += maxLen) {
        out.push(chunk.slice(i, i + maxLen));
      }
    }
  }
  return out.filter((chunk) => chunk.length > 0);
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
