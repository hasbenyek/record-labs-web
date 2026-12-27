import { NextRequest, NextResponse } from "next/server";
import { fetchReleases } from "@/lib/releases";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const fresh = req.nextUrl.searchParams.get("fresh") === "1";
  const bundle = await fetchReleases({ bypassCache: fresh });
  return NextResponse.json(bundle, {
    headers: {
      "Cache-Control": fresh
        ? "no-store, max-age=0"
        : "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
