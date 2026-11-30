/** Public Instagram username from profile URL (for tags and mentions). */
export function instagramHandleFromUrl(url: string | undefined): string | null {
  const value = url?.trim();
  if (!value) return null;
  const m = value.match(/instagram\.com\/([A-Za-z0-9._]+)/i);
  if (!m?.[1]) return null;
  return m[1].replace(/\/+$/, "");
}