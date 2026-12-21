import "server-only";

import { createHash } from "node:crypto";

/**
 * Bunny Stream signed embed URL (Embed View Token Authentication).
 * token = SHA256_HEX(token_security_key + video_id + expires)
 *
 * Only call this after checking on the server that the viewer may watch the
 * video (free preview, or an active enrollment). Returns null when Bunny is
 * not configured yet.
 */
export function getBunnyEmbedUrl(
  videoId: string,
  ttlSeconds = 60 * 60,
): string | null {
  const libraryId = process.env.BUNNY_LIBRARY_ID;
  const tokenKey = process.env.BUNNY_TOKEN_KEY;
  if (!libraryId || !tokenKey || !videoId) return null;

  const expires = Math.floor(Date.now() / 1000) + ttlSeconds;
  const token = createHash("sha256")
    .update(`${tokenKey}${videoId}${expires}`)
    .digest("hex");

  const url = new URL(
    `https://iframe.mediadelivery.net/embed/${encodeURIComponent(libraryId)}/${encodeURIComponent(videoId)}`,
  );
  url.searchParams.set("token", token);
  url.searchParams.set("expires", String(expires));
  url.searchParams.set("autoplay", "false");
  url.searchParams.set("preload", "false");
  url.searchParams.set("responsive", "true");
  return url.toString();
}
