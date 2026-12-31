import { NextRequest, NextResponse } from "next/server";
import { ensureAuthReady, getAuth, getAuthOrigin } from "@/lib/auth";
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

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const redirectUri = (sp.get("redirect_uri") ?? "").trim();
  const state = (sp.get("state") ?? "").trim();
  const codeChallenge = (sp.get("code_challenge") ?? "").trim();
  const retried = sp.get("retry") === "1";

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

  await ensureAuthReady();
  const session = await getAuth().api.getSession({ headers: req.headers });
  if (!session?.user?.id || !session?.session?.token) {
    if (retried) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const authOrigin = getAuthOrigin(req.nextUrl.origin);
    const restart = new URL("/api/auth/desktop/google", authOrigin);
    restart.searchParams.set("redirect_uri", redirectUri);
    restart.searchParams.set("code_challenge", codeChallenge);
    if (state) restart.searchParams.set("state", state);
    restart.searchParams.set("retry", "1");
    const r = NextResponse.redirect(restart.toString(), 302);
    r.headers.set("Cache-Control", "no-store");
    return r;
  }

  const code = await createDesktopCode({
    userId: session.user.id,
    sessionToken: session.session.token,
    codeChallenge,
    ttlMs: 60_000,
  });

  const target = new URL(redirectUri);
  target.searchParams.set("code", code);
  if (state) target.searchParams.set("state", state);

  const deepLink = target.toString();
  const ua = req.headers.get("user-agent") ?? "";
  if (redirectUri.startsWith("recordlabs://") && /android/i.test(ua)) {
    const escapedHref = deepLink
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    const jsUrl = JSON.stringify(deepLink);
    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Returning to Record Labs…</title>
  <style>
    body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0a0b0e;color:#f3f4f8;font-family:system-ui,-apple-system,sans-serif;padding:24px;text-align:center}
    .card{max-width:360px;width:100%;background:#14161c;border:1px solid rgba(255,255,255,.1);border-radius:18px;padding:28px 22px}
    h1{font-size:20px;margin:0 0 8px}
    p{font-size:14px;color:#a1a7b3;margin:0 0 22px;line-height:1.45}
    a.btn{display:inline-block;width:100%;box-sizing:border-box;background:#fff;color:#0d0e12;text-decoration:none;font-weight:600;font-size:15px;padding:12px 18px;border-radius:12px}
  </style>
</head>
<body>
  <div class="card">
    <h1>Signed in to Record Labs</h1>
    <p>Returning to the app automatically. If it doesn't open, tap the button below.</p>
    <a class="btn" href="${escapedHref}">Open Record Labs</a>
  </div>
  <script>
    try { window.location.replace(${jsUrl}); } catch (e) {}
  </script>
</body>
</html>`;
    return new NextResponse(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  }

  const redirectRes = NextResponse.redirect(deepLink, 302);
  redirectRes.headers.set("Cache-Control", "no-store");
  return redirectRes;
}
