import { chromium, type Browser } from "playwright";
import { coverSlideHtml } from "./templates/cover.html.js";
import { artistSlideHtml } from "./templates/artist.html.js";
import {
  fetchImageBytes,
  toDataUrl,
  finalizeSlideJpeg,
  thumbToFullUrl,
} from "./images.js";
import { SOCIAL_CONFIG } from "./config.js";
import type { CityStyleCombo, FeaturedArtist } from "./types.js";

export type RenderInput = {
  combo: CityStyleCombo;
  artistCountInCombo: number;
  artists: FeaturedArtist[];
};

export type RenderedSlide = {
  kind: "cover" | "artist";
  artistId?: string;
  jpeg: Buffer;
};

let browserSingleton: Browser | null = null;

async function getBrowser(): Promise<Browser> {
  if (!browserSingleton) {
    browserSingleton = await chromium.launch({ headless: true });
  }
  return browserSingleton;
}

export async function closeBrowser(): Promise<void> {
  if (browserSingleton) {
    await browserSingleton.close();
    browserSingleton = null;
  }
}

async function screenshotHtml(html: string): Promise<Buffer> {
  const browser = await getBrowser();
  const page = await browser.newPage({
    viewport: {
      width: SOCIAL_CONFIG.slideWidth,
      height: SOCIAL_CONFIG.slideHeight,
    },
    deviceScaleFactor: 1,
  });
  try {
    await page.setContent(html, { waitUntil: "networkidle" });
    const png = await page.screenshot({
      type: "png",
      clip: {
        x: 0,
        y: 0,
        width: SOCIAL_CONFIG.slideWidth,
        height: SOCIAL_CONFIG.slideHeight,
      },
    });
    return finalizeSlideJpeg(png);
  } finally {
    await page.close();
  }
}

async function loadTattooDataUrls(artist: FeaturedArtist): Promise<string[]> {
  const out: string[] = [];
  for (const thumb of artist.tattooUrls) {
    const full = thumbToFullUrl(thumb);
    try {
      const bytes = await fetchImageBytes(full);
      out.push(await toDataUrl(bytes));
    } catch {
      try {
        const bytes = await fetchImageBytes(thumb);
        out.push(await toDataUrl(bytes));
      } catch {
        /* skip broken image */
      }
    }
    if (out.length >= SOCIAL_CONFIG.tattoosPerArtist) break;
  }
  return out;
}

export async function renderSlides(input: RenderInput): Promise<RenderedSlide[]> {
  const { combo, artistCountInCombo, artists } = input;
  const slides: RenderedSlide[] = [];

  const coverAvatars: string[] = [];
  for (const a of artists.slice(0, 8)) {
    try {
      const bytes = await fetchImageBytes(a.avatarUrl);
      coverAvatars.push(await toDataUrl(bytes));
    } catch {
      /* skip */
    }
  }

  const coverHtml = coverSlideHtml({
    combo,
    artistCount: artistCountInCombo,
    avatarDataUrls: coverAvatars,
  });
  slides.push({
    kind: "cover",
    jpeg: await screenshotHtml(coverHtml),
  });

  for (const artist of artists) {
    let avatarDataUrl = "";
    try {
      const bytes = await fetchImageBytes(artist.avatarUrl);
      avatarDataUrl = await toDataUrl(bytes);
    } catch {
      avatarDataUrl =
        "data:image/svg+xml;base64," +
        Buffer.from(
          `<svg xmlns="http://www.w3.org/2000/svg" width="148" height="148"><rect fill="#3f3f46" width="148" height="148"/></svg>`
        ).toString("base64");
    }
    const tattooDataUrls = await loadTattooDataUrls(artist);
    while (tattooDataUrls.length < SOCIAL_CONFIG.tattoosPerArtist) {
      tattooDataUrls.push(tattooDataUrls[0] ?? avatarDataUrl);
    }
    const html = artistSlideHtml({
      artist,
      avatarDataUrl,
      tattooDataUrls,
      city: combo.city,
      style: combo.style,
    });
    slides.push({
      kind: "artist",
      artistId: artist.id,
      jpeg: await screenshotHtml(html),
    });
  }

  return slides;
}