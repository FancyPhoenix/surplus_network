import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  send: vi.fn(async () => ({})),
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
vi.mock("@aws-sdk/s3-request-presigner", () => ({
  getSignedUrl: vi.fn(async () => "https://signed.example/photo"),
}));

import { S3Client } from "@aws-sdk/client-s3";

const ENDPOINT = "https://branch.storage.neon.tech";
const SHOP_ID = "11111111-1111-4111-8111-111111111111";

function jpegFile(name = "shop.jpg") {
  return new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10])], name, {
    type: "image/jpeg",
  });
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

    const result = await uploadPhoto(jpegFile(), "shops", SHOP_ID);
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

    const result = await uploadPhoto(jpegFile(), "shops", SHOP_ID);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.message).toContain("isn’t configured");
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
