export type CompactArtist = {
  id: string;
  name: string;
  location: { city: string; country: string };
  styles: string[];
  links: { instagram?: string };
  tattoo_count?: number;
  thumbs?: string[];
  thumb?: string;
  bio?: string | null;
  follower_count?: number;
  instagram_profile_pic?: string;
  verified?: "artist" | "studio" | "need_to_check";
};

export type FeaturedArtist = {
  id: string;
  name: string;
  instagramHandle: string;
  avatarUrl: string;
  tattooUrls: string[];
  tagged: boolean;
  mentionInCaption: boolean;
};

export type CityStyleCombo = {
  city: string;
  country: string;
  style: string;
};

export type SocialPostStatus =
  | "generated"
  | "publishing"
  | "published"
  | "failed";

export type SelectedPost = {
  combo: CityStyleCombo;
  artists: FeaturedArtist[];
  artistCountInCombo: number;
};