import { NextRequest, NextResponse } from "next/server";
import { ensureAuthReady, getAuth } from "@/lib/auth";
import { createDesktopCode } from "@/lib/db";

export const dynamic = "force-dynamic";

function isAllowedAppRedirect(raw: string): boolean {
  try {
    const u = new URL(raw);
    if (
      u.protocol === "recordlabs:" &&
      u.hostname === "auth" &&
      u.pathname === "/callback"
    ) {
      return true;
    }
    const port = Number(u.port);
    return (
      u.protocol === "http:" &&
      (u.hostname === "127.0.0.1" || u.hostname === "localhost") &&
      u.pathname === "/callback" &&
      u.port.length > 0 &&
      Number.isInteger(port) &&
      port >= 1 &&
      port <= 65535
    );
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  await ensureAuthReady();
  const session = await getAuth().api.getSession({ headers: req.headers });
  if (!session?.user?.id || !session?.session?.token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { codeChallenge?: unknown; redirectUri?: unknown };
  try {
    body = (await req.json()) as { codeChallenge?: unknown; redirectUri?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const codeChallenge =
    typeof body.codeChallenge === "string" ? body.codeChallenge.trim() : "";
  const redirectUri = typeof body.redirectUri === "string" ? body.redirectUri.trim() : "";

  if (!codeChallenge || codeChallenge.length < 32 || codeChallenge.length > 128) {
    return NextResponse.json({ error: "Invalid codeChallenge" }, { status: 400 });
  }
  if (!isAllowedAppRedirect(redirectUri)) {
    return NextResponse.json(
      {
        error:
          "redirectUri must be http://127.0.0.1:<port>/callback or recordlabs://auth/callback",
      },
      { status: 400 },
    );
  }

  const code = await createDesktopCode({
    userId: session.user.id,
    sessionToken: session.session.token,
    codeChallenge,
    ttlMs: 60_000,
  });

  return NextResponse.json({ code });
}
