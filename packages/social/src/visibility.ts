import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { CompactArtist } from "./types.js";

function repoRoot(): string {
  const here = path.dirname(fileURLToPath(import.meta.url));
  return path.resolve(here, "../../..");
}

let allowedCountriesCache: Set<string> | null = null;
let hiddenCdnCache: Set<string> | null = null;

function loadAllowedCountries(): Set<string> {
  if (allowedCountriesCache) return allowedCountriesCache;
  const p = path.join(repoRoot(), "data", "indexes", "countries.json");
  if (!fs.existsSync(p)) {
    allowedCountriesCache = new Set(["unknown"]);
    return allowedCountriesCache;
  }
  const list = JSON.parse(fs.readFileSync(p, "utf8")) as string[];
  allowedCountriesCache = new Set(list.map((c) => c.trim().toLowerCase()));
  return allowedCountriesCache;
}

function loadHiddenCdn(): Set<string> {
  if (hiddenCdnCache) return hiddenCdnCache;
  const p = path.join(repoRoot(), "data", "indexes", "hidden_missing_cdn_images.json");
  if (!fs.existsSync(p)) {
    hiddenCdnCache = new Set();
    return hiddenCdnCache;
  }
  const data = JSON.parse(fs.readFileSync(p, "utf8")) as { artist_ids?: string[] };
  hiddenCdnCache = new Set(
    (data.artist_ids ?? []).map((id) => id.trim().toLowerCase()).filter(Boolean)
  );
  return hiddenCdnCache;
}

function followerCount(artist: CompactArtist): number {
  const fc = artist.follower_count;
  return typeof fc === "number" ? fc : 0;
}

export function isArtistHidden(artist: CompactArtist): boolean {
  const id = artist.id?.trim().toLowerCase();
  if (id && loadHiddenCdn().has(id)) return true;
  if (artist.verified === "studio") return true;
  const count = artist.tattoo_count ?? artist.thumbs?.length ?? 0;
  if (count <= 1) return true;
  const country = (artist.location?.country ?? "").trim().toLowerCase();
  if (!country || !loadAllowedCountries().has(country)) return true;
  const bio = artist.bio;
  if (bio == null || (typeof bio === "string" && !bio.trim())) {
    if (!(count > 5 && followerCount(artist) > 1000)) return true;
  }
  return false;
}

export function isEligibleForSocial(artist: CompactArtist): boolean {
  if (isArtistHidden(artist)) return false;
  const city = artist.location?.city?.trim();
  if (!city || city === "Unknown") return false;
  if (!artist.instagram_profile_pic?.trim()) return false;
  const thumbs = artist.thumbs?.length
    ? artist.thumbs
    : artist.thumb
      ? [artist.thumb]
      : [];
  if (thumbs.length < 3) return false;
  if (!artist.links?.instagram?.trim()) return false;
  return true;
}