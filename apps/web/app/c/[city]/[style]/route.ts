import { NextResponse, type NextRequest } from "next/server";
import { getCompactArtists } from "@/lib/data";
import { socialToSlug } from "@/lib/social-slug";
import { MAIN_STYLE_SLUGS } from "@/lib/social-styles";

type Params = { city: string; style: string };

function directoryFilterUrl(city: string, country: string, style: string): string {
  const params = new URLSearchParams();
  params.set("styles", style);
  params.set("countries", country);
  params.set("cities", city);
  return `/?${params.toString()}`;
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<Params> }
) {
  const { city: citySlug, style: styleSlug } = await context.params;
  const artists = getCompactArtists();

  const styleEntry = MAIN_STYLE_SLUGS.find((s) => s.slug === styleSlug);
  if (!styleEntry) {
    return NextResponse.redirect(new URL("/", _request.url), 302);
  }

  const citySet = new Set<string>();
  let country: string | null = null;

  for (const a of artists) {
    if (a.location.city === "Unknown") continue;
    if (!a.styles.includes(styleEntry.style)) continue;
    if (socialToSlug(a.location.city) !== citySlug) continue;
    citySet.add(a.location.city);
    if (!country) country = a.location.country;
    if (citySet.size > 1) break;
  }

  const city = citySet.size === 1 ? [...citySet][0]! : null;
  if (!city || !country) {
    return NextResponse.redirect(new URL("/", _request.url), 302);
  }

  const dest = new URL(
    directoryFilterUrl(city, country, styleEntry.style),
    _request.url
  );
  return NextResponse.redirect(dest, 302);
}