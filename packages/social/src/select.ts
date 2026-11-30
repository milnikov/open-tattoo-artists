import { SOCIAL_CONFIG, MAIN_STYLES, type MainStyle } from "./config.js";
import { comboKey } from "./slug.js";
import { instagramHandleFromUrl } from "./instagram-handle.js";
import { isEligibleForSocial } from "./visibility.js";
import type {
  CompactArtist,
  FeaturedArtist,
  CityStyleCombo,
  SelectedPost,
} from "./types.js";

export type SelectContext = {
  artists: CompactArtist[];
  /** Combos already used in published posts. */
  postedComboKeys: Set<string>;
  /** Artist ids featured within cooldown window. */
  recentArtistIds: Set<string>;
  /** Recent posts for diversity (newest first). */
  recentCombos: CityStyleCombo[];
  rng?: () => number;
  forceCombo?: CityStyleCombo;
};

function defaultRng(): number {
  return Math.random();
}

function followerCount(a: CompactArtist): number {
  return typeof a.follower_count === "number" ? a.follower_count : 0;
}

export function buildComboMap(
  artists: CompactArtist[],
  optOut: Set<string> = SOCIAL_CONFIG.optOutArtistIds
): Map<string, CompactArtist[]> {
  const map = new Map<string, CompactArtist[]>();
  const styles = new Set<string>(MAIN_STYLES);

  for (const a of artists) {
    if (optOut.has(a.id.toLowerCase())) continue;
    if (!isEligibleForSocial(a)) continue;
    for (const style of a.styles ?? []) {
      if (!styles.has(style)) continue;
      const key = comboKey(a.location.city, a.location.country, style);
      const list = map.get(key);
      if (list) list.push(a);
      else map.set(key, [a]);
    }
  }
  return map;
}

export function listEligibleCombos(
  comboMap: Map<string, CompactArtist[]>
): { key: string; combo: CityStyleCombo; count: number }[] {
  const out: { key: string; combo: CityStyleCombo; count: number }[] = [];
  for (const [key, list] of comboMap) {
    if (list.length < SOCIAL_CONFIG.minArtistsPerCombo) continue;
    const [city, country, style] = key.split("\0");
    if (!city || !country || !style) continue;
    out.push({
      key,
      combo: { city, country, style },
      count: list.length,
    });
  }
  return out;
}

function passesDiversity(
  combo: CityStyleCombo,
  recent: CityStyleCombo[]
): boolean {
  const avoid = recent.slice(0, SOCIAL_CONFIG.recentComboAvoidCount);
  if (avoid.some((c) => c.city === combo.city && c.style === combo.style)) {
    return false;
  }
  return true;
}

export function pickCombo(ctx: SelectContext): {
  combo: CityStyleCombo;
  pool: CompactArtist[];
} | null {
  if (ctx.forceCombo) {
    const key = comboKey(
      ctx.forceCombo.city,
      ctx.forceCombo.country,
      ctx.forceCombo.style
    );
    const map = buildComboMap(ctx.artists);
    const pool = map.get(key);
    if (!pool || pool.length < SOCIAL_CONFIG.minArtistsPerCombo) return null;
    return { combo: ctx.forceCombo, pool };
  }

  const map = buildComboMap(ctx.artists);
  const eligible = listEligibleCombos(map).filter(
    (e) => !ctx.postedComboKeys.has(e.key)
  );
  if (eligible.length === 0) return null;

  const rng = ctx.rng ?? defaultRng;
  let candidates = eligible.filter((e) =>
    passesDiversity(e.combo, ctx.recentCombos)
  );
  if (candidates.length === 0) candidates = eligible;

  const idx = Math.floor(rng() * candidates.length);
  const chosen = candidates[idx]!;
  const pool = map.get(chosen.key);
  if (!pool) return null;
  return { combo: chosen.combo, pool };
}

export function pickArtistsForPost(
  pool: CompactArtist[],
  recentArtistIds: Set<string>
): FeaturedArtist[] {
  const sorted = [...pool].sort((a, b) => {
    const d = followerCount(b) - followerCount(a);
    if (d !== 0) return d;
    return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
  });

  const fresh = sorted.filter((a) => !recentArtistIds.has(a.id.toLowerCase()));
  const source = fresh.length >= SOCIAL_CONFIG.minArtistsPerCombo ? fresh : sorted;

  const take = Math.min(SOCIAL_CONFIG.maxArtistSlides, source.length);
  const selected = source.slice(0, take);

  return selected.map((a) => {
    const handle =
      instagramHandleFromUrl(a.links.instagram) ?? a.id.toLowerCase();
    const tattooUrls = (a.thumbs ?? []).slice(0, SOCIAL_CONFIG.tattoosPerArtist);
    return {
      id: a.id,
      name: a.name,
      instagramHandle: handle,
      avatarUrl: a.instagram_profile_pic!,
      tattooUrls,
      tagged: true,
      mentionInCaption: false,
    };
  });
}

export function selectPost(ctx: SelectContext): SelectedPost | null {
  const picked = pickCombo(ctx);
  if (!picked) return null;
  const featured = pickArtistsForPost(picked.pool, ctx.recentArtistIds);
  return {
    combo: picked.combo,
    artists: featured,
    artistCountInCombo: picked.pool.length,
  };
}

export function isMainStyle(style: string): style is MainStyle {
  return (MAIN_STYLES as readonly string[]).includes(style);
}