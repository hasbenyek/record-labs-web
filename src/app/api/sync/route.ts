import { NextRequest, NextResponse } from "next/server";
import { ensureAuthReady, getAuth } from "@/lib/auth";
import { getUserSync, putUserSync, sanitizeSyncPrefs } from "@/lib/db";

export const dynamic = "force-dynamic";

const MAX_SYNC_BYTES = 10 * 1024 * 1024;

export async function GET(req: NextRequest) {
  await ensureAuthReady();
  const session = await getAuth().api.getSession({ headers: req.headers });
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const record = await getUserSync(session.user.id);
  if (!record) {
    return NextResponse.json({
      revision: 0,
      updatedAtMs: 0,
      payload: null,
    });
  }

  return NextResponse.json({
    revision: record.revision,
    updatedAtMs: record.updatedAtMs,
    payload: record.payload,
  });
}

export async function PUT(req: NextRequest) {
  await ensureAuthReady();
  const session = await getAuth().api.getSession({ headers: req.headers });
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const contentLength = Number(req.headers.get("content-length") ?? 0);
  if (contentLength > MAX_SYNC_BYTES) {
    return NextResponse.json({ error: "Sync payload exceeds 10 MB limit" }, { status: 413 });
  }

  const rawText = await req.text();
  if (Buffer.byteLength(rawText, "utf8") > MAX_SYNC_BYTES) {
    return NextResponse.json({ error: "Sync payload exceeds 10 MB limit" }, { status: 413 });
  }

  let body: {
    baseRevision?: unknown;
    payload?: {
      library?: unknown;
      prefs?: unknown;
      searchHistory?: unknown;
    };
  };
  try {
    body = JSON.parse(rawText) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const baseRevision =
    typeof body.baseRevision === "number" && Number.isInteger(body.baseRevision) && body.baseRevision >= 0
      ? body.baseRevision
      : 0;

  const rawPayload = body.payload;
  const library =
    rawPayload?.library && typeof rawPayload.library === "object" && !Array.isArray(rawPayload.library)
      ? (rawPayload.library as Record<string, unknown>)
      : {};
  const prefs = sanitizeSyncPrefs(rawPayload?.prefs);
  const searchHistory = Array.isArray(rawPayload?.searchHistory)
    ? rawPayload.searchHistory.filter((x): x is string => typeof x === "string").slice(0, 200)
    : [];

  const result = await putUserSync(session.user.id, baseRevision, {
    library,
    prefs,
    searchHistory,
  });

  if (result.conflict) {
    return NextResponse.json(
      {
        conflict: true,
        current: {
          revision: result.current.revision,
          updatedAtMs: result.current.updatedAtMs,
          payload: result.current.payload,
        },
      },
      { status: 409 },
    );
  }

  return NextResponse.json({
    revision: result.revision,
    updatedAtMs: result.updatedAtMs,
  });
}
