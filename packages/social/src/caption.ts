import { SOCIAL_CONFIG, STYLE_HASHTAGS } from "./config.js";
import { shortLinkPath, toSlug } from "./slug.js";
import type { CityStyleCombo, FeaturedArtist } from "./types.js";

const HEADLINES = [
  (city: string, style: string) =>
    `${titleStyle(style)} tattoo artists in ${city}`,
  (city: string, style: string) =>
    `${titleStyle(style)} in ${city} — artists on thetattoo.world`,
  (city: string, style: string) =>
    `Discover ${titleStyle(style).toLowerCase()} artists in ${city}`,
];

function titleStyle(style: string): string {
  if (style === "black&gray") return "Black & gray";
  return style.charAt(0).toUpperCase() + style.slice(1);
}

function cityHashtag(city: string): string {
  const base = toSlug(city).replace(/-/g, "");
  return base ? `${base}tattoo` : "tattoo";
}

export function buildHashtags(combo: CityStyleCombo): string[] {
  const tags: string[] = [];
  const styleTag = STYLE_HASHTAGS[combo.style] ?? `${toSlug(combo.style)}tattoo`;
  tags.push(`#${styleTag}`);
  tags.push(`#${cityHashtag(combo.city)}`);
  tags.push("#tattooartist");
  tags.push("#tattoo");
  tags.push("#thetattooworld");
  return tags.slice(0, SOCIAL_CONFIG.hashtagCount);
}

export type CaptionInput = {
  combo: CityStyleCombo;
  artistCountInCombo: number;
  artists: FeaturedArtist[];
  headlineIndex?: number;
};

export function buildCaption(input: CaptionInput): string {
  const { combo, artistCountInCombo, artists } = input;
  const idx =
    input.headlineIndex ??
    Math.abs(hashString(combo.city + combo.style)) % HEADLINES.length;
  const headline = HEADLINES[idx]!(combo.city, combo.style);
  const link = `${SOCIAL_CONFIG.siteOrigin}${shortLinkPath(combo.city, combo.style)}`;
  const mentions = artists
    .filter((a) => a.mentionInCaption)
    .map((a) => `@${a.instagramHandle.replace(/^@/, "")}`);
  const mentionBlock =
    mentions.length > 0 ? `\n\n${mentions.join(" ")}` : "";
  const hashtags = buildHashtags(combo).join(" ");
  return `${headline}\n\n${artistCountInCombo} artists in our directory.\n${link}${mentionBlock}\n\n${hashtags}`;
}

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0;
  }
  return h;
}