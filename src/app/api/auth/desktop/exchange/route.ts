import { NextRequest, NextResponse } from "next/server";
import { ensureAuthReady } from "@/lib/auth";
import { consumeDesktopCode, getGoogleSubForUser, getUserById } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  await ensureAuthReady();
  let body: { code?: unknown; codeVerifier?: unknown };
  try {
    body = (await req.json()) as { code?: unknown; codeVerifier?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const code = typeof body.code === "string" ? body.code.trim() : "";
  const codeVerifier = typeof body.codeVerifier === "string" ? body.codeVerifier.trim() : "";
  if (!code || !codeVerifier || codeVerifier.length < 32 || codeVerifier.length > 128) {
    return NextResponse.json({ error: "Missing or invalid PKCE parameters" }, { status: 400 });
  }

  const exchanged = await consumeDesktopCode({ code, codeVerifier });
  if (!exchanged) {
    return NextResponse.json(
      { error: "Invalid, expired, or mismatched authorization code" },
      { status: 400 },
    );
  }

  const user = await getUserById(exchanged.userId);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const googleSub = await getGoogleSubForUser(user.id);

  return NextResponse.json({
    token: exchanged.sessionToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      googleSub,
    },
  });
}
