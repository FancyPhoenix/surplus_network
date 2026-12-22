import { sendSignInCode } from "@/lib/auth/sign-in";
import { jsonError, readJsonObject, requiredText } from "@/lib/api/validation";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  const body = await readJsonObject(req);
  if (!body) return jsonError("Expected a JSON object.");

  const email = requiredText(body.email, 320);
  if (!email || !EMAIL_PATTERN.test(email)) {
    return jsonError("Enter a valid email address.");
  }

  const role = body.role;
  if (role !== "buyer" && role !== "seller") {
    return jsonError("Role must be 'buyer' or 'seller'.");
  }

  const result = await sendSignInCode(email, role);
  if (!result.ok) return jsonError(result.message);

  return Response.json({ ok: true, code: result.code });
}
