interface DevAuthInbox {
  __rlDevOtps?: Map<string, { otp: string; updatedAtMs: number }>;
  __rlDevMagicLinks?: Map<string, { url: string; updatedAtMs: number }>;
}

const g = globalThis as unknown as DevAuthInbox;

function otpMap(): Map<string, { otp: string; updatedAtMs: number }> {
  if (!g.__rlDevOtps) g.__rlDevOtps = new Map();
  return g.__rlDevOtps;
}

function linkMap(): Map<string, { url: string; updatedAtMs: number }> {
  if (!g.__rlDevMagicLinks) g.__rlDevMagicLinks = new Map();
  return g.__rlDevMagicLinks;
}

export function getDevOtpForEmail(email: string): string | null {
  if (process.env.NODE_ENV === "production") return null;
  return otpMap().get(email.trim().toLowerCase())?.otp ?? null;
}

export function getDevMagicLinkForEmail(email: string): string | null {
  if (process.env.NODE_ENV === "production") return null;
  return linkMap().get(email.trim().toLowerCase())?.url ?? null;
}

async function sendViaResend(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return false;
  const from = process.env.RESEND_FROM_EMAIL?.trim() || "Record Labs <auth@recordlab.cv>";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [params.to],
      subject: params.subject,
      html: params.html,
      text: params.text,
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    console.error(`[RecordLabs Auth] Resend error (${res.status}): ${body}`);
    throw new Error(`Email delivery failed (${res.status})`);
  }
  return true;
}

export async function sendOtpEmail(email: string, otp: string): Promise<void> {
  const key = email.trim().toLowerCase();
  if (process.env.NODE_ENV !== "production") {
    otpMap().set(key, { otp, updatedAtMs: Date.now() });
  }
  const sent = await sendViaResend({
    to: email,
    subject: `${otp} is your Record Labs sign-in code`,
    text: `Your Record Labs verification code is ${otp}. It expires in 10 minutes.`,
    html: `<div style="font-family:system-ui,-apple-system,sans-serif;background:#0e0f12;color:#f4f5f8;padding:32px;border-radius:14px;max-width:460px">
      <h2 style="margin:0 0 12px;font-size:20px">Sign in to Record Labs</h2>
      <p style="color:#a1a7b3;margin:0 0 20px;line-height:1.5">Enter this 6-digit code in the app to continue. It expires in 10 minutes.</p>
      <div style="font-size:32px;font-weight:700;letter-spacing:8px;background:#1a1d24;padding:16px 20px;border-radius:10px;text-align:center;color:#ffffff">${otp}</div>
      <p style="color:#6d7380;font-size:12px;margin:20px 0 0">If you didn't request this code, you can safely ignore this email.</p>
    </div>`,
  });
  if (!sent) {
    console.log(`[RecordLabs Dev Auth] OTP for ${email}: ${otp}`);
  }
}

export async function sendMagicLinkEmail(email: string, url: string): Promise<void> {
  const key = email.trim().toLowerCase();
  if (process.env.NODE_ENV !== "production") {
    linkMap().set(key, { url, updatedAtMs: Date.now() });
  }
  const sent = await sendViaResend({
    to: email,
    subject: "Your Record Labs sign-in link",
    text: `Click this link to sign in to Record Labs: ${url}\nIt expires in 10 minutes.`,
    html: `<div style="font-family:system-ui,-apple-system,sans-serif;background:#0e0f12;color:#f4f5f8;padding:32px;border-radius:14px;max-width:460px">
      <h2 style="margin:0 0 12px;font-size:20px">Sign in to Record Labs</h2>
      <p style="color:#a1a7b3;margin:0 0 20px;line-height:1.5">Tap the button below to complete your sign-in. This link expires in 10 minutes.</p>
      <a href="${url}" style="display:inline-block;background:#4a8efc;color:#ffffff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:10px">Sign in to Record Labs</a>
      <p style="color:#6d7380;font-size:12px;margin:20px 0 0;word-break:break-all">${url}</p>
    </div>`,
  });
  if (!sent) {
    console.log(`[RecordLabs Dev Auth] Magic link for ${email}: ${url}`);
  }
}
