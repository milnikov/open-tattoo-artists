export const SOCIAL_POST_STATUSES = [
  "generated",
  "publishing",
  "published",
  "failed",
] as const;

export type SocialPostStatus = (typeof SOCIAL_POST_STATUSES)[number];

export type SocialFeaturedArtist = {
  id: string;
  name: string;
  instagramHandle: string;
  avatarUrl: string;
  tattooUrls: string[];
  tagged: boolean;
  mentionInCaption: boolean;
};

export type SocialPost = {
  id: string;
  slot_key: string;
  city: string;
  country: string;
  style: string;
  featured_artists: SocialFeaturedArtist[];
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

export const SOCIAL_POSTS_PAGE_SIZE = 20;