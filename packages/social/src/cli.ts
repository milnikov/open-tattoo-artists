import { loadCompactArtists } from "./load-artists.js";
import { selectPost } from "./select.js";
import { buildCaption } from "./caption.js";
import { renderSlides, closeBrowser } from "./render.js";
import { createR2Client, uploadSocialSlide } from "./r2.js";
import { publishCarousel } from "./instagram.js";
import {
  createServiceClient,
  dailySlotKey,
  loadSelectionContext,
  upsertPost,
  saveInstagramCredentials,
} from "./supabase.js";
import { refreshLongLivedTokenIfConfigured } from "./instagram.js";
import type { CityStyleCombo } from "./types.js";

function parseArgs(argv: string[]): {
  dryRun: boolean;
  forceCombo?: CityStyleCombo;
  publish: boolean;
} {
  let dryRun = process.env.DRY_RUN === "1" || process.env.DRY_RUN === "true";
  let publish = process.env.SOCIAL_PUBLISH_ENABLED === "1";
  let forceCombo: CityStyleCombo | undefined;

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dry-run") dryRun = true;
    if (a === "--publish") {
      dryRun = false;
      publish = true;
    }
    if (a === "--city" && argv[i + 1]) {
      const city = argv[++i]!;
      const styleIdx = argv.indexOf("--style");
      const countryIdx = argv.indexOf("--country");
      const style = styleIdx >= 0 ? argv[styleIdx + 1] : undefined;
      const country =
        countryIdx >= 0 ? argv[countryIdx + 1] : "United States";
      if (style) {
        forceCombo = { city, country: country!, style };
      }
    }
  }

  if (!publish && !dryRun) {
    dryRun = true;
  }

  return { dryRun, forceCombo, publish };
}

async function main(): Promise<void> {
  const { dryRun, forceCombo, publish } = parseArgs(process.argv.slice(2));
  const slotKey = dailySlotKey();

  const supabase = createServiceClient();
  const ctx = await loadSelectionContext(supabase);

  if (ctx.existingSlot?.status === "published") {
    console.log(`Slot ${slotKey} already published (${ctx.existingSlot.id}).`);
    return;
  }
  if (ctx.existingSlot?.status === "generated" && dryRun) {
    console.log(`Slot ${slotKey} already has a generated post.`);
    return;
  }

  const artists = loadCompactArtists();
  const selected = selectPost({
    artists,
    postedComboKeys: ctx.postedComboKeys,
    recentArtistIds: ctx.recentArtistIds,
    recentCombos: ctx.recentCombos,
    forceCombo,
  });

  if (!selected) {
    throw new Error("No eligible city+style combination found");
  }

  let caption = buildCaption({
    combo: selected.combo,
    artistCountInCombo: selected.artistCountInCombo,
    artists: selected.artists,
  });

  await upsertPost(supabase, {
    slot_key: slotKey,
    city: selected.combo.city,
    country: selected.combo.country,
    style: selected.combo.style,
    featured_artists: selected.artists,
    caption,
    slide_urls: [],
    status: "publishing",
    dry_run: dryRun,
  });

  console.log(
    `Rendering ${selected.artists.length + 1} slides for ${selected.combo.city} / ${selected.combo.style}…`
  );

  const slides = await renderSlides({
    combo: selected.combo,
    artistCountInCombo: selected.artistCountInCombo,
    artists: selected.artists,
  });
  await closeBrowser();

  const r2 = createR2Client();
  const postId = slotKey;
  const slideUrls: string[] = [];
  for (let i = 0; i < slides.length; i++) {
    const url = await uploadSocialSlide(r2, postId, i, slides[i]!.jpeg);
    slideUrls.push(url);
    console.log(`Uploaded slide ${i + 1}/${slides.length}`);
  }

  if (dryRun || !publish) {
    await upsertPost(supabase, {
      slot_key: slotKey,
      city: selected.combo.city,
      country: selected.combo.country,
      style: selected.combo.style,
      featured_artists: selected.artists,
      caption,
      slide_urls: slideUrls,
      status: "generated",
      dry_run: true,
      error_message: null,
    });
    console.log("Dry run complete — saved as generated.");
    return;
  }

  try {
    const refreshed = await refreshLongLivedTokenIfConfigured();
    if (refreshed.accessToken) {
      process.env.INSTAGRAM_ACCESS_TOKEN = refreshed.accessToken;
      await saveInstagramCredentials(supabase, {
        accessToken: refreshed.accessToken,
        expiresInSeconds: refreshed.expiresIn,
      });
    }

    const result = await publishCarousel({
      slideUrls,
      artists: selected.artists,
      caption,
      rebuildCaption: (featured) =>
        buildCaption({
          combo: selected.combo,
          artistCountInCombo: selected.artistCountInCombo,
          artists: featured,
        }),
    });

    caption = result.caption;

    await upsertPost(supabase, {
      slot_key: slotKey,
      city: selected.combo.city,
      country: selected.combo.country,
      style: selected.combo.style,
      featured_artists: result.artists,
      caption,
      slide_urls: slideUrls,
      status: "published",
      dry_run: false,
      instagram_media_id: result.mediaId,
      instagram_permalink: result.permalink,
      error_message: null,
      published_at: new Date().toISOString(),
    });
    console.log(`Published: ${result.permalink || result.mediaId}`);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await upsertPost(supabase, {
      slot_key: slotKey,
      city: selected.combo.city,
      country: selected.combo.country,
      style: selected.combo.style,
      featured_artists: selected.artists,
      caption,
      slide_urls: slideUrls,
      status: "failed",
      dry_run: false,
      error_message: message,
    });
    throw err;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});