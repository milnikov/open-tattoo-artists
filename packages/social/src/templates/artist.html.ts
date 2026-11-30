import type { FeaturedArtist } from "../types.js";
import { SOCIAL_CONFIG } from "../config.js";

export function artistSlideHtml(input: {
  artist: FeaturedArtist;
  avatarDataUrl: string;
  tattooDataUrls: string[];
  city: string;
  style: string;
}): string {
  const { artist, avatarDataUrl, tattooDataUrls, city, style } = input;
  const handle = `@${artist.instagramHandle.replace(/^@/, "")}`;
  const tattoos = tattooDataUrls
    .map(
      (src) =>
        `<div class="cell"><img src="${src}" alt="" /></div>`
    )
    .join("");
  const styleLabel = style === "black&gray" ? "Black & gray" : style;

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: ${SOCIAL_CONFIG.slideWidth}px;
    height: ${SOCIAL_CONFIG.slideHeight}px;
    font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
    background: #111116;
    color: #fafafa;
    display: flex;
    flex-direction: column;
    padding: 56px 48px;
  }
  .top {
    display: flex;
    align-items: center;
    gap: 28px;
    margin-bottom: 36px;
  }
  .avatar-wrap {
    flex-shrink: 0;
    width: 148px;
    height: 148px;
    border-radius: 999px;
    overflow: hidden;
    border: 4px solid #3f3f46;
  }
  .avatar-wrap img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .info h2 {
    font-size: 40px;
    font-weight: 700;
    line-height: 1.15;
    max-height: 2.3em;
    overflow: hidden;
  }
  .handle {
    font-size: 32px;
    color: #a1a1aa;
    margin-top: 8px;
  }
  .context {
    font-size: 24px;
    color: #71717a;
    margin-top: 12px;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    flex: 1;
    min-height: 0;
  }
  .cell {
    border-radius: 12px;
    overflow: hidden;
    background: #27272a;
    aspect-ratio: 4/5;
  }
  .cell img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .foot {
    font-size: 22px;
    color: #52525b;
    margin-top: 24px;
    text-align: right;
  }
</style>
</head>
<body>
  <div class="top">
    <div class="avatar-wrap">
      <img src="${avatarDataUrl}" alt="" width="148" height="148" />
    </div>
    <div class="info">
      <h2>${escapeHtml(truncateName(artist.name))}</h2>
      <div class="handle">${escapeHtml(handle)}</div>
      <div class="context">${escapeHtml(styleLabel)} · ${escapeHtml(city)}</div>
    </div>
  </div>
  <div class="grid">${tattoos}</div>
  <div class="foot">thetattoo.world</div>
</body>
</html>`;
}

function truncateName(name: string, max = 80): string {
  const t = name.trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1)}…`;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}