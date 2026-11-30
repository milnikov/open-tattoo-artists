import test from "node:test";
import assert from "node:assert/strict";
import { selectPost, buildComboMap } from "./select.js";
import { comboKey } from "./slug.js";
import { toSlug, shortLinkPath } from "./slug.js";
import { buildCaption } from "./caption.js";
import type { CompactArtist } from "./types.js";

const sampleArtist = (partial: Partial<CompactArtist> & { id: string }): CompactArtist => ({
  id: partial.id,
  name: partial.name ?? partial.id,
  location: partial.location ?? { city: "London", country: "United Kingdom" },
  styles: partial.styles ?? ["fineline"],
  links: partial.links ?? { instagram: `https://instagram.com/${partial.id}` },
  tattoo_count: partial.tattoo_count ?? 10,
  thumbs: partial.thumbs ?? ["https://img.thetattoo.world/a/t/1.webp", "https://img.thetattoo.world/a/t/2.webp", "https://img.thetattoo.world/a/t/3.webp"],
  bio: partial.bio ?? "Bio",
  follower_count: partial.follower_count ?? 5000,
  instagram_profile_pic: partial.instagram_profile_pic ?? "https://img.tettattoo.world/a/p.jpg",
  ...partial,
});

test("toSlug normalizes city and style", () => {
  assert.equal(toSlug("São Paulo"), "sao-paulo");
  assert.equal(toSlug("black&gray"), "blackandgray");
  assert.equal(shortLinkPath("London", "fineline"), "/c/london/fineline");
});

test("selectPost picks artists up to max", () => {
  const artists: CompactArtist[] = [];
  for (let i = 0; i < 25; i++) {
    artists.push(
      sampleArtist({
        id: `artist_${i}`,
        follower_count: 10000 - i * 100,
      })
    );
  }
  const comboMap = buildComboMap(artists);
  const key = comboKey("London", "United Kingdom", "fineline");
  assert.ok(comboMap.get(key)?.length === 25);

  const post = selectPost({
    artists,
    postedComboKeys: new Set(),
    recentArtistIds: new Set(),
    recentCombos: [],
    rng: () => 0,
    forceCombo: { city: "London", country: "United Kingdom", style: "fineline" },
  });
  assert.ok(post);
  assert.equal(post!.artists.length, 19);
});

test("buildCaption includes short link", () => {
  const caption = buildCaption({
    combo: { city: "London", country: "United Kingdom", style: "fineline" },
    artistCountInCombo: 42,
    artists: [],
  });
  assert.match(caption, /thetattoo\.world\/c\/london\/fineline/);
});