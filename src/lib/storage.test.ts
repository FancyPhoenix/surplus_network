import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  send: vi.fn<(command: { input: Record<string, unknown> }) => Promise<unknown>>(async () => ({})),
}));

vi.mock("@aws-sdk/client-s3", () => {
  const command = (name: string) =>
    vi.fn(function CommandMock(this: { input: unknown; name: string }, input: unknown) {
      this.input = input;
      this.name = name;
    });
  return {
    S3Client: vi.fn(function S3ClientMock(this: unknown) {
      return { send: mocks.send };
    }),
    PutObjectCommand: command("PutObject"),
    GetObjectCommand: command("GetObject"),
    DeleteObjectsCommand: command("DeleteObjects"),
    HeadObjectCommand: command("HeadObject"),
  };
});

import { S3Client } from "@aws-sdk/client-s3";

const ENDPOINT = "https://branch.storage.neon.tech";
const SHOP_ID = "11111111-1111-4111-8111-111111111111";

const jpeg = (width = 40, height = 20) =>
  sharp({ create: { width, height, channels: 3, background: "#0f8a4f" } })
    .withMetadata({ orientation: 6 }) // taken with the phone held upright
    .jpeg()
    .toBuffer();

async function jpegFile(width?: number, height?: number) {
  return new File([new Uint8Array(await jpeg(width, height))], "shop.jpg", { type: "image/jpeg" });
}

beforeEach(() => {
  vi.stubEnv("AWS_ENDPOINT_URL_S3", ENDPOINT);
  vi.stubEnv("AWS_REGION", "ap-southeast-1");
  vi.stubEnv("AWS_ACCESS_KEY_ID", "test-key");
  vi.stubEnv("AWS_SECRET_ACCESS_KEY", "test-secret");
  vi.stubEnv("PHOTO_BUCKET", "uploads");
  mocks.send.mockClear();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("uploadPhoto", () => {
  it("targets the configured Neon branch storage with explicit credentials", async () => {
    vi.resetModules();
    const { uploadPhoto } = await import("./storage");

    const result = await uploadPhoto(await jpegFile(), "shops", SHOP_ID);
    expect(result.ok).toBe(true);
    expect(S3Client).toHaveBeenCalledWith({
      forcePathStyle: true,
      endpoint: ENDPOINT,
      region: "ap-southeast-1",
      credentials: { accessKeyId: "test-key", secretAccessKey: "test-secret" },
    });
    expect(mocks.send).toHaveBeenCalledTimes(1);
  });

  it("explains clearly when storage env vars are missing", async () => {
    vi.stubEnv("AWS_ENDPOINT_URL_S3", "");
    vi.stubEnv("AWS_ACCESS_KEY_ID", "");
    vi.stubEnv("AWS_SECRET_ACCESS_KEY", "");
    vi.resetModules();
    const { uploadPhoto } = await import("./storage");

    const result = await uploadPhoto(await jpegFile(), "shops", SHOP_ID);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.message).toContain("isn’t configured");
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it("stores a small upright WebP without the original metadata", async () => {
    vi.resetModules();
    const { uploadPhoto } = await import("./storage");

    const result = await uploadPhoto(await jpegFile(4000, 3000), "listings", SHOP_ID);
    expect(result).toEqual({ ok: true, key: expect.stringMatching(/^listings\/.+\.webp$/) });
    const { input } = mocks.send.mock.calls[0][0];
    expect(input.ContentType).toBe("image/webp");
    const stored = await sharp(input.Body as Buffer).metadata();
    expect(stored).toMatchObject({ format: "webp", width: 960, height: 1280 });
    expect(stored.exif).toBeUndefined();
  });

  it("refuses a damaged photo", async () => {
    vi.resetModules();
    const { uploadPhoto } = await import("./storage");
    const damaged = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10])], "shop.jpg");
    expect((await uploadPhoto(damaged, "shops", SHOP_ID)).ok).toBe(false);
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it("rejects files whose bytes are not JPEG, PNG or WebP", async () => {
    vi.resetModules();
    const { uploadPhoto } = await import("./storage");

    const result = await uploadPhoto(new File([new Uint8Array([1, 2, 3])], "shop.txt"), "shops", SHOP_ID);
    expect(result.ok).toBe(false);
    expect(mocks.send).not.toHaveBeenCalled();
  });
});

describe("GET /api/photos", () => {
  const KEY = `shops/${SHOP_ID}/22222222-2222-4222-8222-222222222222.jpg`;
  const get = async (key: string, query = "") => {
    vi.resetModules();
    const { GET } = await import("@/app/api/photos/[...key]/route");
    return GET(new Request(`http://localhost/api/photos/${key}${query}`), {
      params: Promise.resolve({ key: key.split("/") }),
    });
  };

  it("resizes older full-size photos and lets browsers keep them", async () => {
    const bytes = await jpeg(3000, 4000);
    mocks.send.mockResolvedValueOnce({ Body: { transformToByteArray: async () => new Uint8Array(bytes) } });
    const res = await get(KEY, "?w=256");
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toContain("immutable");
    const image = await sharp(await res.arrayBuffer()).metadata();
    expect(image).toMatchObject({ format: "webp", width: 256, height: 192 });
  });

  it("refuses other keys and widths without reading the bucket", async () => {
    expect((await get("private/notes.txt")).status).toBe(404);
    expect((await get(KEY, "?w=257")).status).toBe(400);
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it("doesn't let a temporary failure be cached", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.send.mockRejectedValueOnce(new Error("timeout"));
    const failed = await get(KEY);
    expect([failed.status, failed.headers.get("Cache-Control")]).toEqual([503, "no-store"]);
    mocks.send.mockRejectedValueOnce(Object.assign(new Error("gone"), { name: "NoSuchKey" }));
    expect((await get(KEY)).status).toBe(404);
  });
});
