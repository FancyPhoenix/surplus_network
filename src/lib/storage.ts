/**
 * Photo storage on Neon Object Storage (S3-compatible), server-side only.
 *
 * - Objects live in the private `uploads` bucket (override with PHOTO_BUCKET).
 * - Postgres stores only the object key; pages show photos through
 *   /api/photos/<key>, which reads the bucket and resizes. Keys contain a
 *   random UUID, so nobody can list or guess other photos.
 * - Keys are `listings/<shopId>/<uuid>.<ext>` and `shops/<shopId>/<uuid>.<ext>`:
 *   a new key per upload (never overwritten), scoped to the shop that owns it.
 *
 * Credentials come from the standard AWS_* variables that `neon env pull`
 * writes (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_ENDPOINT_URL_S3,
 * AWS_REGION). They must also be set on Vercel, since Neon only injects them
 * into Functions automatically.
 */

import { randomUUID } from "node:crypto";
import {
  DeleteObjectsCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { PHOTO_MAX_WIDTH } from "@/lib/photo-widths";

const BUCKET = process.env.PHOTO_BUCKET || "uploads";
const ENDPOINT = process.env.AWS_ENDPOINT_URL_S3;
const REGION = process.env.AWS_REGION || "auto";
const ACCESS_KEY_ID = process.env.AWS_ACCESS_KEY_ID;
const SECRET_ACCESS_KEY = process.env.AWS_SECRET_ACCESS_KEY;

export const PHOTO_MAX_BYTES = 4 * 1024 * 1024;
/** Refuses images that are small files but decode to a huge picture. */
const MAX_INPUT_PIXELS = 120_000_000;

export type PhotoFolder = "listings" | "shops";

function missingStorageVars(): string[] {
  return (
    [
      ["AWS_ENDPOINT_URL_S3", ENDPOINT],
      ["AWS_ACCESS_KEY_ID", ACCESS_KEY_ID],
      ["AWS_SECRET_ACCESS_KEY", SECRET_ACCESS_KEY],
    ] as const
  )
    .filter(([, value]) => !value)
    .map(([name]) => name);
}

let client: S3Client | undefined;
function s3(): S3Client {
  // Neon requires path-style addressing. Pass the branch endpoint, region and
  // credentials explicitly so hosting platforms that don't inject Neon's
  // AWS_* variables still target the right bucket.
  client ??= new S3Client({
    forcePathStyle: true,
    endpoint: ENDPOINT,
    region: REGION,
    ...(ACCESS_KEY_ID && SECRET_ACCESS_KEY
      ? {
          credentials: {
            accessKeyId: ACCESS_KEY_ID,
            secretAccessKey: SECRET_ACCESS_KEY,
          },
        }
      : {}),
  });
  return client;
}

type ImageType = { contentType: string; extension: string };

/**
 * Identifies JPEG, PNG and WebP from the file's first bytes. The browser's
 * declared type and the file name are not trusted.
 */
export function detectImageType(bytes: Uint8Array): ImageType | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { contentType: "image/jpeg", extension: "jpg" };
  }
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length >= 8 && png.every((b, i) => bytes[i] === b)) {
    return { contentType: "image/png", extension: "png" };
  }
  const ascii = (start: number, end: number) => String.fromCharCode(...bytes.slice(start, end));
  if (bytes.length >= 12 && ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") {
    return { contentType: "image/webp", extension: "webp" };
  }
  return null;
}

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const KEY_PATTERN = new RegExp(`^(listings|shops)/(${UUID})/${UUID}\\.(jpg|png|webp)$`);

/**
 * True when `key` is a photo key this module wrote for `folder` and `shopId`.
 * Older rows hold only a file name (from before uploads worked); those are
 * not keys and show the placeholder instead.
 */
export function isPhotoKey(key: unknown, folder?: PhotoFolder, shopId?: string): key is string {
  if (typeof key !== "string") return false;
  const match = KEY_PATTERN.exec(key);
  if (!match) return false;
  if (folder && match[1] !== folder) return false;
  if (shopId && match[2] !== shopId.toLowerCase()) return false;
  return true;
}

/**
 * Shrinks a photo to at most `width` pixels on its longest side, as WebP.
 * Applies the camera's rotation and drops metadata such as GPS position.
 */
async function toWebp(bytes: Uint8Array, width: number): Promise<Buffer> {
  // Loaded here so pages that only build photo addresses don't load it.
  const { default: sharp } = await import("sharp");
  return sharp(bytes, { limitInputPixels: MAX_INPUT_PIXELS, failOn: "error" })
    .rotate()
    .resize({ width, height: width, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 78 })
    .toBuffer();
}

export type UploadResult = { ok: true; key: string } | { ok: false; message: string };

/** Resizes and uploads a JPEG, PNG or WebP photo (max 4 MB) for a shop. */
export async function uploadPhoto(
  file: File,
  folder: PhotoFolder,
  shopId: string,
): Promise<UploadResult> {
  const missing = missingStorageVars();
  if (missing.length > 0) {
    console.error(`Photo upload failed: missing ${missing.join(", ")}`);
    return {
      ok: false,
      message: "Photo storage isn’t configured on this deployment. Please try again later.",
    };
  }

  if (file.size === 0 || file.size > PHOTO_MAX_BYTES) {
    return { ok: false, message: "Use a JPEG, PNG or WebP photo under 4 MB." };
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!detectImageType(bytes)) {
    return { ok: false, message: "Use a JPEG, PNG or WebP photo under 4 MB." };
  }

  let photo: Buffer;
  try {
    photo = await toWebp(bytes, PHOTO_MAX_WIDTH);
  } catch (error) {
    console.error("Photo could not be read", error);
    return { ok: false, message: "We couldn't read this photo. Please try another one." };
  }

  const key = `${folder}/${shopId.toLowerCase()}/${randomUUID()}.webp`;
  try {
    await s3().send(
      new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: photo,
        ContentType: "image/webp",
        // Keys are never reused, so a browser may keep the bytes for good.
        CacheControl: "private, max-age=31536000, immutable",
      }),
    );
  } catch (error) {
    console.error("Photo upload failed", error);
    return { ok: false, message: "We couldn't upload the photo. Please try again." };
  }
  return { ok: true, key };
}

/** The permanent address of a stored photo, or null for a missing or legacy value. */
export function photoUrl(key: string | null | undefined): string | null {
  return isPhotoKey(key) ? `/api/photos/${key}` : null;
}

export type ReadPhotoResult =
  | { ok: true; bytes: Buffer }
  | { ok: false; reason: "missing" | "unavailable" };

/** Reads a stored photo, resized to at most `width` pixels, as WebP. */
export async function readPhoto(key: string, width: number): Promise<ReadPhotoResult> {
  const missing = missingStorageVars();
  if (missing.length > 0) {
    console.error(`Reading photo failed: missing ${missing.join(", ")}`);
    return { ok: false, reason: "unavailable" };
  }
  try {
    const object = await s3().send(new GetObjectCommand({ Bucket: BUCKET, Key: key }));
    if (!object.Body) return { ok: false, reason: "missing" };
    return { ok: true, bytes: await toWebp(await object.Body.transformToByteArray(), width) };
  } catch (error) {
    if (error instanceof Error && error.name === "NoSuchKey") return { ok: false, reason: "missing" };
    console.error("Reading photo failed", error);
    return { ok: false, reason: "unavailable" };
  }
}

/** True when the object exists in the bucket. */
export async function photoExists(key: string): Promise<boolean> {
  try {
    await s3().send(new HeadObjectCommand({ Bucket: BUCKET, Key: key }));
    return true;
  } catch {
    return false;
  }
}

/**
 * Deletes stored photos. Best effort: a failure is logged, not thrown, so it
 * never undoes the database change that made the photos unused.
 */
export async function deletePhotos(keys: (string | null | undefined)[]): Promise<void> {
  const objects = keys.filter((k): k is string => isPhotoKey(k)).map((Key) => ({ Key }));
  if (objects.length === 0) return;
  try {
    await s3().send(new DeleteObjectsCommand({ Bucket: BUCKET, Delete: { Objects: objects } }));
  } catch (error) {
    console.error("Deleting photos failed", error);
  }
}
