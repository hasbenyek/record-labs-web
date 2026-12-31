import { NextRequest, NextResponse } from "next/server";
import { ensureAuthReady, getAuth, getAuthOrigin, googleOAuthEnabled } from "@/lib/auth";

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

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const redirectUri = (sp.get("redirect_uri") ?? "").trim();
  const state = (sp.get("state") ?? "").trim();
  const codeChallenge = (sp.get("code_challenge") ?? "").trim();

  if (!codeChallenge || codeChallenge.length < 32 || codeChallenge.length > 128) {
    return NextResponse.json({ error: "Invalid code_challenge" }, { status: 400 });
  }
  if (!isAllowedAppRedirect(redirectUri)) {
    return NextResponse.json(
      {
        error:
          "redirect_uri must be http://127.0.0.1:<port>/callback or recordlabs://auth/callback",
      },
      { status: 400 },
    );
  }
  if (!googleOAuthEnabled) {
    return NextResponse.json(
      { error: "Google OAuth is not configured on this server." },
      { status: 503 },
    );
  }

  await ensureAuthReady();

  const authOrigin = getAuthOrigin(req.nextUrl.origin);
  const completeUrl = new URL("/api/auth/desktop/complete", authOrigin);
  completeUrl.searchParams.set("redirect_uri", redirectUri);
  completeUrl.searchParams.set("code_challenge", codeChallenge);
  if (state) {
    completeUrl.searchParams.set("state", state);
  }

  const headers = new Headers(req.headers);
  headers.set("origin", authOrigin);

  const res = await getAuth().api.signInSocial({
    body: {
      provider: "google",
      callbackURL: completeUrl.toString(),
      disableRedirect: true,
    },
    headers,
    asResponse: true,
  });

  let data: { url?: string; error?: string; message?: string } = {};
  try {
    data = (await res.json()) as { url?: string; error?: string; message?: string };
  } catch {
    // handled below
  }

  if (!res.ok || !data.url) {
    return NextResponse.json(
      { error: data.message || data.error || "Could not start Google sign-in" },
      { status: res.status && res.status >= 400 ? res.status : 500 },
    );
  }

  const redirectRes = NextResponse.redirect(data.url, 302);
  for (const cookie of res.headers.getSetCookie()) {
    redirectRes.headers.append("set-cookie", cookie);
  }
  redirectRes.headers.set("Cache-Control", "no-store");
  return redirectRes;
}
