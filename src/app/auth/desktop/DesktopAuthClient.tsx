"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

interface DesktopAuthClientProps {
  redirectUri: string;
  state: string;
  codeChallenge: string;
  provider?: string;
  handoff?: boolean;
  googleEnabled: boolean;
}

export function DesktopAuthClient({
  redirectUri,
  state,
  codeChallenge,
  provider,
  handoff = false,
  googleEnabled,
}: DesktopAuthClientProps) {
  const { data: session, isPending } = authClient.useSession();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"email" | "otp" | "magic-sent">("email");
  const [busy, setBusy] = useState(false);
  const [autoCompleting, setAutoCompleting] = useState(false);
  const [autoTriggeredGoogle, setAutoTriggeredGoogle] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  const missingParams = !redirectUri || !codeChallenge;

  const completeDesktopHandoff = useCallback(async () => {
    setAutoCompleting(true);
    setError(null);
    setStatus("Completing sign-in for Record Labs Desktop...");
    try {
      const res = await fetch("/api/auth/desktop/code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codeChallenge, redirectUri }),
      });
      const json = (await res.json()) as { code?: string; error?: string };
      if (!res.ok || !json.code) {
        throw new Error(json.error || "Could not create desktop authorization code");
      }
      const target = new URL(redirectUri);
      target.searchParams.set("code", json.code);
      if (state) target.searchParams.set("state", state);
      setCompleted(true);
      setStatus("Signed in! Redirecting back to Record Labs...");
      window.location.assign(target.toString());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to complete sign-in");
      setAutoCompleting(false);
    }
  }, [codeChallenge, redirectUri, state]);

  useEffect(() => {
    if (missingParams || isPending || autoCompleting || completed) return;
    if (provider === "google" && googleEnabled && !handoff && !autoTriggeredGoogle) {
      const cb = new URL(window.location.href);
      cb.searchParams.set("handoff", "1");
      setAutoTriggeredGoogle(true);
      setBusy(true);
      setStatus("Opening Google sign-in...");
      void authClient.signIn
        .social({ provider: "google", callbackURL: cb.toString() })
        .then((res) => {
          if (res?.error) {
            setError(res.error.message || "Google sign-in failed");
            setStatus(null);
            setBusy(false);
          }
        })
        .catch((err) => {
          setError(err instanceof Error ? err.message : "Google sign-in failed");
          setStatus(null);
          setBusy(false);
        });
      return;
    }
    if (session?.user) {
      void completeDesktopHandoff();
    }
  }, [
    autoCompleting,
    autoTriggeredGoogle,
    completeDesktopHandoff,
    completed,
    googleEnabled,
    handoff,
    isPending,
    missingParams,
    provider,
    session?.user,
  ]);

  async function handleGoogleSignIn() {
    setBusy(true);
    setError(null);
    setStatus("Redirecting to Google...");
    try {
      const cb = new URL(window.location.href);
      cb.searchParams.set("handoff", "1");
      const res = await authClient.signIn.social({
        provider: "google",
        callbackURL: cb.toString(),
      });
      if (res?.error) {
        setError(res.error.message || "Google sign-in failed");
        setStatus(null);
        setBusy(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed");
      setStatus(null);
      setBusy(false);
    }
  }

  async function handleSendOtp() {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !trimmed.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    setBusy(true);
    setError(null);
    setStatus("Sending 6-digit sign-in code...");
    try {
      const res = await authClient.emailOtp.sendVerificationOtp({
        email: trimmed,
        type: "sign-in",
      });
      if (res.error) throw new Error(res.error.message || "Could not send code");
      setStep("otp");
      setStatus(`We sent a 6-digit code to ${trimmed}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send code");
    } finally {
      setBusy(false);
    }
  }

  async function handleVerifyOtp() {
    const trimmed = email.trim().toLowerCase();
    const code = otp.trim();
    if (code.length !== 6) {
      setError("Enter the 6-digit code from your email.");
      return;
    }
    setBusy(true);
    setError(null);
    setStatus("Verifying code...");
    try {
      const res = await authClient.signIn.emailOtp({ email: trimmed, otp: code });
      if (res.error) throw new Error(res.error.message || "Invalid or expired code");
      await completeDesktopHandoff();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid or expired code");
    } finally {
      setBusy(false);
    }
  }

  async function handleSendMagicLink() {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !trimmed.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    setBusy(true);
    setError(null);
    setStatus("Sending magic link...");
    try {
      const res = await authClient.signIn.magicLink({
        email: trimmed,
        callbackURL: window.location.href,
      });
      if (res.error) throw new Error(res.error.message || "Could not send magic link");
      setStep("magic-sent");
      setStatus(`Magic link sent to ${trimmed}. Open it in this browser to finish sign-in.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send magic link");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#0a0b0e] text-[#f3f4f8] flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#12141a] p-7 shadow-2xl">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-7 h-7 rounded-lg bg-[#4a8efc]/15 border border-[#4a8efc]/30 flex items-center justify-center text-[#4a8efc] font-bold text-sm">
            R
          </div>
          <span className="text-xs font-semibold tracking-widest uppercase text-white/50">
            Record Labs Account
          </span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight mb-1.5">
          {completed ? "You're signed in" : "Sign in to Record Labs"}
        </h1>
        <p className="text-sm text-white/60 mb-6">
          {completed
            ? "You can safely close this browser tab and return to the app."
            : "Sync your playlists, liked songs, listening history, and settings across devices."}
        </p>

        {missingParams && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-200 mb-4">
            Missing desktop sign-in parameters. Start login again from the Record Labs app.
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-200 mb-4">
            {error}
          </div>
        )}

        {status && !error && (
          <div className="rounded-xl border border-[#4a8efc]/25 bg-[#4a8efc]/10 p-3.5 text-sm text-blue-100 mb-4">
            {status}
          </div>
        )}

        {!missingParams && !completed && !autoCompleting && (
          <div className="space-y-4">
            {googleEnabled && (
              <>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleGoogleSignIn()}
                  className="w-full h-11 rounded-xl bg-white text-[#0c0d11] font-semibold text-sm hover:bg-white/90 transition disabled:opacity-50 cursor-pointer"
                >
                  Continue with Google
                </button>
                <div className="flex items-center gap-3 text-xs text-white/35">
                  <div className="h-px flex-1 bg-white/10" />
                  <span>or continue with email</span>
                  <div className="h-px flex-1 bg-white/10" />
                </div>
              </>
            )}

            {step === "email" && (
              <div className="space-y-3">
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-white/5 border border-white/12 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#4a8efc]"
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleSendOtp()}
                  className="w-full h-11 rounded-xl bg-[#4a8efc] text-white font-semibold text-sm hover:bg-[#3a7fee] transition disabled:opacity-50 cursor-pointer"
                >
                  Send 6-digit code
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleSendMagicLink()}
                  className="w-full h-10 rounded-xl bg-white/5 border border-white/10 text-white/80 font-medium text-sm hover:bg-white/10 transition disabled:opacity-50 cursor-pointer"
                >
                  Send magic link instead
                </button>
              </div>
            )}

            {step === "otp" && (
              <div className="space-y-3">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="6-digit code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  className="w-full h-11 px-3.5 rounded-xl bg-white/5 border border-white/12 text-base tracking-[0.35em] text-center font-semibold text-white placeholder:text-white/35 placeholder:tracking-normal focus:outline-none focus:border-[#4a8efc]"
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleVerifyOtp()}
                  className="w-full h-11 rounded-xl bg-[#4a8efc] text-white font-semibold text-sm hover:bg-[#3a7fee] transition disabled:opacity-50 cursor-pointer"
                >
                  Verify &amp; Sign in
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setStep("email");
                    setOtp("");
                    setError(null);
                    setStatus(null);
                  }}
                  className="w-full h-9 text-xs text-white/50 hover:text-white/80 cursor-pointer"
                >
                  Use a different email
                </button>
              </div>
            )}

            {step === "magic-sent" && (
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setStep("email");
                  setStatus(null);
                }}
                className="w-full h-10 rounded-xl bg-white/5 border border-white/10 text-white/80 font-medium text-sm hover:bg-white/10 cursor-pointer"
              >
                Back
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
