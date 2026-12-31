import { NextRequest, NextResponse } from "next/server";
import { ensureAuthReady, getAuth } from "@/lib/auth";
import { getGoogleSubForUser } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  await ensureAuthReady();
  const session = await getAuth().api.getSession({ headers: req.headers });
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const googleSub = await getGoogleSubForUser(session.user.id);
  return NextResponse.json(
    {
      user: {
        id: session.user.id,
        name: session.user.name ?? "",
        email: session.user.email ?? "",
        image: session.user.image ?? null,
        googleSub,
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
