import { toNextJsHandler } from "better-auth/next-js";
import type { NextRequest } from "next/server";
import { ensureAuthReady, getAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";

let cachedHandler: ReturnType<typeof toNextJsHandler> | null = null;
function getHandler() {
  if (!cachedHandler) {
    cachedHandler = toNextJsHandler(getAuth());
  }
  return cachedHandler;
}

export async function GET(req: NextRequest) {
  await ensureAuthReady();
  return getHandler().GET(req);
}

export async function POST(req: NextRequest) {
  await ensureAuthReady();
  return getHandler().POST(req);
}
