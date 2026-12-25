import { jsonError } from "@/lib/api/validation";
import { PHOTO_MAX_WIDTH, PHOTO_WIDTHS } from "@/lib/photo-widths";
import { isPhotoKey, readPhoto } from "@/lib/storage";

export const runtime = "nodejs";

/**
 * A stored photo as WebP: /api/photos/<key>?w=256. The address never changes,
 * so browsers and the CDN can cache it. Keys contain a random UUID, so
 * addresses can't be guessed, and they are never reused for another photo.
 * The CDN copy lasts a day so that deleted photos stop being served.
 */
export async function GET(req: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const key = (await params).key.join("/");
  if (!isPhotoKey(key)) return jsonError("Photo not found", 404);

  const width = Number(new URL(req.url).searchParams.get("w") ?? PHOTO_MAX_WIDTH);
  if (!(PHOTO_WIDTHS as readonly number[]).includes(width)) return jsonError("Unsupported width.");

  const photo = await readPhoto(key, width);
  if (!photo.ok) {
    return photo.reason === "missing"
      ? jsonError("Photo not found", 404)
      : Response.json(
          { error: "Photo unavailable." },
          { status: 503, headers: { "Cache-Control": "no-store" } },
        );
  }

  return new Response(new Uint8Array(photo.bytes), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, s-maxage=86400, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
