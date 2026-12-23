import { Hono } from "hono";
import { S3Client, HeadObjectCommand, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { Pool } from "pg";

const app = new Hono();

app.onError((err: Error, c) => {
  console.error("Function error:", err);
  return c.json({ error: err.message || "Internal error" }, 500);
});

const s3 = new S3Client({
  region: "auto",
  endpoint: process.env.AWS_ENDPOINT_URL_S3,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
  forcePathStyle: true,
});

const JWKS = createRemoteJWKSet(new URL(process.env.NEON_AUTH_JWKS_URL!));

let pool: Pool | null = null;

function getPool(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL_UNPOOLED!,
      max: 5,
      ssl: { rejectUnauthorized: false },
    });
  }
  return pool;
}

type UploadStartBody = { contentType?: string; size?: number };
type UploadCompleteBody = { key?: string; contentType?: string; size?: number };

const BUCKET = "user-files";
const MAX_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "application/pdf", "text/plain"];

async function verifyToken(authHeader: string | undefined): Promise<string | null> {
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7);
  try {
    const { payload } = await jwtVerify(token, JWKS);
    return payload.sub ?? null;
  } catch {
    return null;
  }
}

function isError(value: unknown): value is Error {
  return value instanceof Error;
}

// Start upload: returns presigned PUT URL
app.post("/upload/start", async (c) => {
  const userId = await verifyToken(c.req.header("Authorization"));
  if (!userId) return c.json({ error: "Unauthorized" }, 401);

  const body = (await c.req.json().catch(() => ({}))) as UploadStartBody;
  const { contentType, size } = body;
  if (!contentType || !ALLOWED_TYPES.includes(contentType)) {
    return c.json({ error: "Invalid content type" }, 400);
  }
  if (!size || size > MAX_SIZE || size <= 0) {
    return c.json({ error: "Invalid size" }, 400);
  }

  const key = `${userId}/${crypto.randomUUID()}`;
  const url = await getSignedUrl(
    s3,
    new PutObjectCommand({ Bucket: BUCKET, Key: key, ContentType: contentType, ContentLength: size }),
    { expiresIn: 300 },
  );

  // Insert pending file record so ownership is tracked from the start
  try {
    const pgPool = getPool();
    await pgPool.query(
      `INSERT INTO files (owner_id, object_key, content_type, size, status)
       VALUES ($1, $2, $3, $4, 'pending')
       ON CONFLICT (object_key) DO NOTHING`,
      [userId, key, contentType, size]
    );
  } catch (dbErr: unknown) {
    const message = isError(dbErr) ? dbErr.message : String(dbErr);
    return c.json({ error: "DB error: " + message }, 500);
  }

  return c.json({ key, url, contentType, size });
});

// Complete upload: verify object exists with declared size/type, mark ready
app.post("/upload/complete", async (c) => {
  const userId = await verifyToken(c.req.header("Authorization"));
  if (!userId) return c.json({ error: "Unauthorized" }, 401);

  const body = (await c.req.json().catch(() => ({}))) as UploadCompleteBody;
  const { key, contentType, size } = body;
  if (!key || !key.startsWith(`${userId}/`)) {
    return c.json({ error: "Invalid key" }, 400);
  }

  const pgPool = getPool();

  // Idempotent: if already completed, return success without re-processing
  let existing: { rows: Array<{ status: string }> };
  try {
    existing = await pgPool.query(
      "SELECT status FROM files WHERE object_key = $1 AND owner_id = $2",
      [key, userId]
    );
  } catch (dbErr: unknown) {
    const message = isError(dbErr) ? dbErr.message : String(dbErr);
    return c.json({ error: "DB error: " + message }, 500);
  }
  if (existing.rows.length > 0 && existing.rows[0].status === "ready") {
    return c.json({ ok: true, key, duplicate: true });
  }

  // Verify object exists in S3 with matching size and content type
  try {
    const head = await s3.send(new HeadObjectCommand({ Bucket: BUCKET, Key: key }));
    if (head.ContentLength !== size) {
      return c.json({ error: "Size mismatch" }, 400);
    }
    if (head.ContentType !== contentType) {
      return c.json({ error: "Content type mismatch" }, 400);
    }
  } catch {
    return c.json({ error: "Object not found" }, 404);
  }

  // Mark file as ready in the database
  await pgPool.query(
    `INSERT INTO files (owner_id, object_key, content_type, size, status)
     VALUES ($1, $2, $3, $4, 'ready')
     ON CONFLICT (object_key) DO UPDATE SET status = 'ready', updated_at = now()`,
    [userId, key, contentType, size]
  );

  return c.json({ ok: true, key });
});

// List caller's files (owner-scoped)
app.get("/files", async (c) => {
  const userId = await verifyToken(c.req.header("Authorization"));
  if (!userId) return c.json({ error: "Unauthorized" }, 401);

  const pgPool = getPool();
  const result = await pgPool.query(
    `SELECT id, object_key, content_type, size, status, created_at
     FROM files
     WHERE owner_id = $1
     ORDER BY created_at DESC`,
    [userId]
  );

  return c.json({ files: result.rows });
});

// Get presigned GET URL for one of the caller's files
app.get("/files/*", async (c) => {
  const userId = await verifyToken(c.req.header("Authorization"));
  if (!userId) return c.json({ error: "Unauthorized" }, 401);

  const key = c.req.path.replace("/files/", "");
  if (!key.startsWith(`${userId}/`)) {
    return c.json({ error: "Forbidden" }, 403);
  }

  const pgPool = getPool();
  // Verify the file belongs to this user before handing out a download URL
  const result = await pgPool.query(
    "SELECT id FROM files WHERE object_key = $1 AND owner_id = $2",
    [key, userId]
  );
  if (result.rows.length === 0) {
    return c.json({ error: "File not found" }, 404);
  }

  const url = await getSignedUrl(
    s3,
    new GetObjectCommand({ Bucket: BUCKET, Key: key }),
    { expiresIn: 300 },
  );

  return c.json({ url });
});

export default app;
