import type { CityStyleCombo } from "./types.js";

/** URL slug for city or style in /c/{city}/{style}. */
export function toSlug(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function shortLinkPath(city: string, style: string): string {
  return `/c/${toSlug(city)}/${toSlug(style)}`;
}

export function comboKey(city: string, country: string, style: string): string {
  return `${city}\0${country}\0${style}`;
}

export function parseComboKey(key: string): CityStyleCombo | null {
  const parts = key.split("\0");
  if (parts.length !== 3) return null;
  return { city: parts[0]!, country: parts[1]!, style: parts[2]! };
}