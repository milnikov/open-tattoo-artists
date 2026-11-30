/** Top styles used for Instagram combos (matches directory volume). */
export const MAIN_STYLES = [
  "black&gray",
  "illustrative",
  "realism",
  "fineline",
  "traditional",
  "floral",
  "dotwork",
  "neotraditional",
  "newschool",
  "minimalist",
  "watercolor",
  "geometric",
  "trashpolka",
  "tribal",
  "lettering",
  "sketch",
  "japanese",
  "anime",
  "coverup",
] as const;

export type MainStyle = (typeof MAIN_STYLES)[number];

export const SOCIAL_CONFIG = {
  slideWidth: 1080,
  slideHeight: 1350,
  maxArtistSlides: 19,
  minArtistsPerCombo: 3,
  minTattooPhotos: 3,
  tattoosPerArtist: 3,
  minFullImageWidth: 500,
  artistCooldownDays: 30,
  postsPerDay: 1,
  recentComboAvoidCount: 3,
  hashtagCount: 5,
  siteOrigin: (process.env.SITE_ORIGIN || "https://thetattoo.world").replace(
    /\/$/,
    ""
  ),
  imagesPublicBase: (
    process.env.R2_PUBLIC_URL ||
    process.env.NEXT_PUBLIC_IMAGES_BASE_URL ||
    "https://img.thetattoo.world"
  ).replace(/\/$/, ""),
  optOutArtistIds: new Set(
    (process.env.SOCIAL_OPT_OUT_ARTIST_IDS || "")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  ),
} as const;

export const STYLE_HASHTAGS: Record<string, string> = {
  "black&gray": "blackandgreytattoo",
  illustrative: "illustrativetattoo",
  realism: "realismtattoo",
  fineline: "finelinetattoo",
  traditional: "traditionaltattoo",
  floral: "floraltattoo",
  dotwork: "dotworktattoo",
  neotraditional: "neotraditionaltattoo",
  newschool: "newschooltattoo",
  minimalist: "minimaltattoo",
  watercolor: "watercolortattoo",
  geometric: "geometrictattoo",
  trashpolka: "trashpolkatattoo",
  tribal: "tribaltattoo",
  lettering: "letteringtattoo",
  sketch: "sketchtattoo",
  japanese: "japanesetattoo",
  anime: "animetattoo",
  coverup: "coveruptattoo",
};