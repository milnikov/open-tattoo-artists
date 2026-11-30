import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { SOCIAL_CONFIG } from "./config.js";

function requireEnv(name: string): string {
  const v = process.env[name]?.trim();
  if (!v) throw new Error(`Missing environment variable: ${name}`);
  return v;
}

export function createR2Client(): S3Client {
  const accountId = requireEnv("R2_ACCOUNT_ID");
  return new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: requireEnv("R2_ACCESS_KEY_ID"),
      secretAccessKey: requireEnv("R2_SECRET_ACCESS_KEY"),
    },
  });
}

export function r2Bucket(): string {
  return requireEnv("R2_BUCKET");
}

export function publicUrlForKey(key: string): string {
  return `${SOCIAL_CONFIG.imagesPublicBase}/${key.replace(/^\//, "")}`;
}

export async function uploadSocialSlide(
  client: S3Client,
  postId: string,
  index: number,
  jpeg: Buffer
): Promise<string> {
  const key = `social/instagram/${postId}/${String(index).padStart(2, "0")}.jpg`;
  await client.send(
    new PutObjectCommand({
      Bucket: r2Bucket(),
      Key: key,
      Body: jpeg,
      ContentType: "image/jpeg",
      CacheControl: "public, max-age=31536000, immutable",
    })
  );
  return publicUrlForKey(key);
}

/** Optional: read source object via S3 (bypasses CDN bot rules). */
export async function getObjectBytes(
  client: S3Client,
  key: string
): Promise<Buffer> {
  const res = await client.send(
    new GetObjectCommand({ Bucket: r2Bucket(), Key: key })
  );
  const body = res.Body;
  if (!body) throw new Error(`Empty body for ${key}`);
  const chunks: Uint8Array[] = [];
  for await (const chunk of body as AsyncIterable<Uint8Array>) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

export function urlToR2Key(url: string): string | null {
  const base = SOCIAL_CONFIG.imagesPublicBase.replace(/\/$/, "");
  if (!url.startsWith(base)) return null;
  return url.slice(base.length + 1);
}