import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { CompactArtist } from "./types.js";

function repoRoot(): string {
  const here = path.dirname(fileURLToPath(import.meta.url));
  return path.resolve(here, "../../..");
}

export function loadCompactArtists(): CompactArtist[] {
  const p = path.join(repoRoot(), "data", "indexes", "artists.compact.json");
  if (!fs.existsSync(p)) {
    throw new Error(`Missing compact index at ${p}`);
  }
  return JSON.parse(fs.readFileSync(p, "utf8")) as CompactArtist[];
}