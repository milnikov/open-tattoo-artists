import type { FeaturedArtist } from "./types.js";

const API_VERSION = "v21.0";

function graphBase(): string {
  return (
    process.env.INSTAGRAM_GRAPH_HOST?.trim() || "https://graph.instagram.com"
  ).replace(/\/$/, "");
}

function igUserId(): string {
  const id = process.env.INSTAGRAM_USER_ID?.trim();
  if (!id) throw new Error("Missing INSTAGRAM_USER_ID");
  return id;
}

function accessToken(): string {
  const t = process.env.INSTAGRAM_ACCESS_TOKEN?.trim();
  if (!t) throw new Error("Missing INSTAGRAM_ACCESS_TOKEN");
  return t;
}

type TagSpec = { username: string; x: number; y: number };

async function postJson<T>(
  path: string,
  body: Record<string, unknown>
): Promise<T> {
  const url = `${graphBase()}/${API_VERSION}${path}`;
  const params = new URLSearchParams();
  params.set("access_token", accessToken());
  for (const [k, v] of Object.entries(body)) {
    if (v === undefined) continue;
    if (typeof v === "object") params.set(k, JSON.stringify(v));
    else params.set(k, String(v));
  }
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params.toString(),
  });
  const json = (await res.json()) as T & { error?: { message?: string } };
  if (!res.ok) {
    throw new Error(
      json.error?.message || `Instagram API ${res.status}: ${JSON.stringify(json)}`
    );
  }
  return json;
}

async function getJson<T>(path: string, query: Record<string, string>): Promise<T> {
  const q = new URLSearchParams(query);
  q.set("access_token", accessToken());
  const url = `${graphBase()}/${API_VERSION}${path}?${q.toString()}`;
  const res = await fetch(url);
  const json = (await res.json()) as T & { error?: { message?: string } };
  if (!res.ok) {
    throw new Error(
      json.error?.message || `Instagram API ${res.status}: ${JSON.stringify(json)}`
    );
  }
  return json;
}

export async function refreshLongLivedTokenIfConfigured(): Promise<{
  accessToken?: string;
  expiresIn?: number;
}> {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN?.trim();
  const appSecret = process.env.INSTAGRAM_APP_SECRET?.trim();
  // Page tokens from graph.facebook.com are not refreshed with ig_refresh_token.
  if (!token || !appSecret || !graphBase().includes("graph.instagram.com")) {
    return {};
  }
  const url = `${graphBase()}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`;
  const res = await fetch(url);
  if (!res.ok) return {};
  const data = (await res.json()) as {
    access_token?: string;
    expires_in?: number;
  };
  return {
    accessToken: data.access_token,
    expiresIn: data.expires_in,
  };
}

async function createImageContainer(
  imageUrl: string,
  opts: {
    isCarouselItem: boolean;
    userTags?: TagSpec[];
  }
): Promise<string> {
  const body: Record<string, unknown> = {
    image_url: imageUrl,
    is_carousel_item: opts.isCarouselItem,
  };
  if (opts.userTags?.length) {
    body.user_tags = opts.userTags;
  }
  const res = await postJson<{ id: string }>(`/${igUserId()}/media`, body);
  return res.id;
}

async function waitContainerReady(containerId: string): Promise<void> {
  for (let i = 0; i < 12; i++) {
    const st = await getJson<{ status_code?: string }>(`/${containerId}`, {
      fields: "status_code",
    });
    const code = st.status_code;
    if (code === "FINISHED") return;
    if (code === "ERROR" || code === "EXPIRED") {
      throw new Error(`Container ${containerId} status: ${code}`);
    }
    await new Promise((r) => setTimeout(r, 5000));
  }
  throw new Error(`Container ${containerId} not ready in time`);
}

export type PublishInput = {
  slideUrls: string[];
  artists: FeaturedArtist[];
  caption: string;
  rebuildCaption: (artists: FeaturedArtist[]) => string;
};

export type PublishResult = {
  mediaId: string;
  permalink: string;
  artists: FeaturedArtist[];
  caption: string;
};

export async function publishCarousel(input: PublishInput): Promise<PublishResult> {
  const { slideUrls } = input;
  const artists = [...input.artists];
  let caption = input.caption;
  if (slideUrls.length < 2) {
    throw new Error("Carousel needs at least 2 slides");
  }

  const childIds: string[] = [];

  const coverId = await createImageContainer(slideUrls[0]!, {
    isCarouselItem: true,
  });
  childIds.push(coverId);
  await waitContainerReady(coverId);

  for (let i = 0; i < artists.length; i++) {
    const artist = artists[i]!;
    const imageUrl = slideUrls[i + 1];
    if (!imageUrl) continue;
    const tags: TagSpec[] = [
      { username: artist.instagramHandle.replace(/^@/, ""), x: 0.12, y: 0.12 },
    ];
    try {
      const id = await createImageContainer(imageUrl, {
        isCarouselItem: true,
        userTags: artist.tagged ? tags : undefined,
      });
      childIds.push(id);
      await waitContainerReady(id);
    } catch {
      artist.tagged = false;
      artist.mentionInCaption = true;
      const id = await createImageContainer(imageUrl, {
        isCarouselItem: true,
      });
      childIds.push(id);
      await waitContainerReady(id);
    }
  }

  if (artists.some((a) => a.mentionInCaption)) {
    caption = input.rebuildCaption(artists);
  }

  const carousel = await postJson<{ id: string }>(`/${igUserId()}/media`, {
    media_type: "CAROUSEL",
    children: childIds.join(","),
    caption,
  });
  await waitContainerReady(carousel.id);

  const published = await postJson<{ id: string }>(
    `/${igUserId()}/media_publish`,
    { creation_id: carousel.id }
  );

  const media = await getJson<{ permalink?: string }>(`/${published.id}`, {
    fields: "permalink",
  });

  return {
    mediaId: published.id,
    permalink: media.permalink || "",
    artists,
    caption,
  };
}