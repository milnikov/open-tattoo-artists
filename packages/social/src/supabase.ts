import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import ws from "ws";
import { comboKey } from "./slug.js";
import type {
  CityStyleCombo,
  FeaturedArtist,
  SocialPostStatus,
} from "./types.js";
import { SOCIAL_CONFIG } from "./config.js";

export type SocialPostRow = {
  id: string;
  slot_key: string;
  city: string;
  country: string;
  style: string;
  featured_artists: FeaturedArtist[];
  caption: string;
  slide_urls: string[];
  status: SocialPostStatus;
  instagram_media_id: string | null;
  instagram_permalink: string | null;
  error_message: string | null;
  dry_run: boolean;
  created_at: string;
  published_at: string | null;
};

function requireEnv(name: string): string {
  const v = process.env[name]?.trim();
  if (!v) throw new Error(`Missing environment variable: ${name}`);
  return v;
}

export function createServiceClient(): SupabaseClient {
  return createClient(
    requireEnv("SUPABASE_URL"),
    requireEnv("SUPABASE_SERVICE_ROLE_KEY"),
    {
      auth: { persistSession: false, autoRefreshToken: false },
      // Node < 22 has no global WebSocket; Supabase realtime-js still loads at init.
      realtime: { transport: ws as unknown as typeof WebSocket },
    }
  );
}

export function dailySlotKey(date = new Date()): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export async function loadSelectionContext(
  client: SupabaseClient
): Promise<{
  postedComboKeys: Set<string>;
  recentArtistIds: Set<string>;
  recentCombos: CityStyleCombo[];
  existingSlot: SocialPostRow | null;
}> {
  const { data: posts, error } = await client
    .from("social_posts")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) throw error;

  const postedComboKeys = new Set<string>();
  const recentArtistIds = new Set<string>();
  const recentCombos: CityStyleCombo[] = [];
  const cooldownMs = SOCIAL_CONFIG.artistCooldownDays * 86_400_000;
  const now = Date.now();

  for (const row of posts ?? []) {
    const combo: CityStyleCombo = {
      city: row.city,
      country: row.country,
      style: row.style,
    };
    if (row.status === "published") {
      postedComboKeys.add(comboKey(combo.city, combo.country, combo.style));
    }
    if (recentCombos.length < SOCIAL_CONFIG.recentComboAvoidCount) {
      recentCombos.push(combo);
    }
    const created = new Date(row.created_at).getTime();
    if (now - created <= cooldownMs) {
      for (const a of (row.featured_artists as FeaturedArtist[]) ?? []) {
        recentArtistIds.add(a.id.toLowerCase());
      }
    }
  }

  const slotKey = dailySlotKey();
  const existingSlot =
    (posts ?? []).find((p) => p.slot_key === slotKey) ?? null;

  return {
    postedComboKeys,
    recentArtistIds,
    recentCombos,
    existingSlot: existingSlot as SocialPostRow | null,
  };
}

export async function upsertPost(
  client: SupabaseClient,
  row: {
    slot_key: string;
    city: string;
    country: string;
    style: string;
    featured_artists: FeaturedArtist[];
    caption: string;
    slide_urls: string[];
    status: SocialPostStatus;
    dry_run: boolean;
    instagram_media_id?: string | null;
    instagram_permalink?: string | null;
    error_message?: string | null;
    published_at?: string | null;
  }
): Promise<string> {
  const { data, error } = await client
    .from("social_posts")
    .upsert(row, { onConflict: "slot_key" })
    .select("id")
    .single();
  if (error) throw error;
  return data.id as string;
}

export async function saveInstagramCredentials(
  client: SupabaseClient,
  input: {
    accessToken: string;
    expiresInSeconds?: number;
    igUserId?: string;
  }
): Promise<void> {
  const expiresAt = input.expiresInSeconds
    ? new Date(Date.now() + input.expiresInSeconds * 1000).toISOString()
    : null;
  const { error } = await client.from("social_credentials").upsert(
    {
      provider: "instagram",
      access_token: input.accessToken,
      ig_user_id: input.igUserId ?? null,
      expires_at: expiresAt,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "provider" }
  );
  if (error) throw error;
}