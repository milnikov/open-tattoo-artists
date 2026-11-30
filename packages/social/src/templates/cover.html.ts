import type { CityStyleCombo } from "../types.js";
import { SOCIAL_CONFIG } from "../config.js";
import { shortLinkPath } from "../slug.js";

export function coverSlideHtml(input: {
  combo: CityStyleCombo;
  artistCount: number;
  avatarDataUrls: string[];
}): string {
  const { combo, artistCount, avatarDataUrls } = input;
  const link = `${SOCIAL_CONFIG.siteOrigin}${shortLinkPath(combo.city, combo.style)}`;
  const styleLabel =
    combo.style === "black&gray" ? "Black & gray" : combo.style;
  const avatars = avatarDataUrls
    .slice(0, 8)
    .map(
      (src) =>
        `<img class="avatar" src="${src}" alt="" width="120" height="120" />`
    )
    .join("");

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
    background: linear-gradient(160deg, #0f0f12 0%, #1a1a22 45%, #0d0d10 100%);
    color: #f4f4f5;
    display: flex;
    flex-direction: column;
    padding: 72px 64px;
  }
  .eyebrow {
    font-size: 28px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #a1a1aa;
    margin-bottom: 16px;
  }
  h1 {
    font-size: 72px;
    font-weight: 700;
    line-height: 1.05;
    margin-bottom: 12px;
  }
  .style {
    font-size: 44px;
    color: #e4e4e7;
    margin-bottom: 32px;
  }
  .meta {
    font-size: 30px;
    color: #d4d4d8;
    margin-bottom: 40px;
  }
  .avatars {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    margin-top: auto;
    margin-bottom: 48px;
  }
  .avatar {
    width: 120px;
    height: 120px;
    border-radius: 999px;
    object-fit: cover;
    border: 3px solid rgba(255,255,255,0.15);
  }
  .brand {
    font-size: 26px;
    color: #71717a;
  }
  .link {
    font-size: 24px;
    color: #a1a1aa;
    margin-top: 8px;
    word-break: break-all;
  }
</style>
</head>
<body>
  <div class="eyebrow">thetattoo.world</div>
  <h1>${escapeHtml(combo.city)}</h1>
  <div class="style">${escapeHtml(styleLabel)}</div>
  <div class="meta">${artistCount} artists in our directory</div>
  <div class="avatars">${avatars}</div>
  <div class="brand">Open tattoo artist directory</div>
  <div class="link">${escapeHtml(link)}</div>
</body>
</html>`;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}