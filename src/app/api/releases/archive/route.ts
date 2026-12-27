import { NextRequest, NextResponse } from "next/server";
import { fetchReleaseArchive } from "@/lib/releases";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const fresh = req.nextUrl.searchParams.get("fresh") === "1";
  const archive = await fetchReleaseArchive({ bypassCache: fresh });
  return NextResponse.json(archive, {
    headers: {
      "Cache-Control": fresh
        ? "no-store, max-age=0"
        : "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
