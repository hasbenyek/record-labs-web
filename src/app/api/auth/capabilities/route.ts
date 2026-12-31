import { NextRequest, NextResponse } from "next/server";
import { ensureAuthReady, googleOAuthEnabled } from "@/lib/auth";
import { getDevOtpForEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  await ensureAuthReady();
  const devMode = process.env.NODE_ENV !== "production" && !process.env.RESEND_API_KEY?.trim();
  const devEmail = req.nextUrl.searchParams.get("devOtpEmail");
  return NextResponse.json({
    googleEnabled: googleOAuthEnabled,
    emailEnabled: true,
    devMode,
    ...(devMode && devEmail ? { lastDevOtp: getDevOtpForEmail(devEmail) } : {}),
  });
}
