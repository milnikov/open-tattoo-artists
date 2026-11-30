import sharp from "sharp";

export async function fetchImageBytes(url: string): Promise<Buffer> {
  const res = await fetch(url, {
    headers: { "user-agent": "OpenTattooArtists-Social/1.0" },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: HTTP ${res.status}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  return buf;
}

export async function toDataUrl(buf: Buffer): Promise<string> {
  let pipeline = sharp(buf);
  const meta = await pipeline.metadata();
  const mime =
    meta.format === "png"
      ? "image/png"
      : meta.format === "webp"
        ? "image/webp"
        : "image/jpeg";
  if (meta.format === "webp" || meta.format === "png") {
    const jpeg = await sharp(buf).jpeg({ quality: 88 }).toBuffer();
    return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
  }
  return `data:${mime};base64,${buf.toString("base64")}`;
}

/** Instagram wants JPEG slides; re-encode and fit 4:5 at 1080×1350. */
export async function finalizeSlideJpeg(buf: Buffer): Promise<Buffer> {
  return sharp(buf)
    .resize(1080, 1350, { fit: "cover", position: "centre" })
    .jpeg({ quality: 90, mozjpeg: true })
    .toBuffer();
}

export function thumbToFullUrl(thumbUrl: string): string {
  return thumbUrl.replace("/thumb/", "/full/");
}