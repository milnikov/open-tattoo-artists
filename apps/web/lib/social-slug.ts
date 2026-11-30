/** Must stay aligned with packages/social/src/slug.ts */

export function socialToSlug(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function socialShortLinkPath(city: string, style: string): string {
  return `/c/${socialToSlug(city)}/${socialToSlug(style)}`;
}