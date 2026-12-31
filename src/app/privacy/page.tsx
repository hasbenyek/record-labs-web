import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { DESKTOP_REPO } from "@/lib/releases";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Record Labs collects, uses, stores, and protects account and sync data when you use Record Labs Cloud or sign in with Google.",
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-studio text-ink">
      <SiteHeader />

      <main
        id="main-content"
        className="mx-auto w-full max-w-3xl flex-1 px-4 py-14 md:px-8 md:py-20"
      >
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#FF3B30]">
          Legal
        </p>
        <h1 className="mt-3 font-outfit text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-3 text-sm text-muted">
          Last updated: December 31, 2026 &middot; Effective for{" "}
          <strong className="font-medium text-ink">Record Labs</strong> (
          <Link
            href="/"
            className="underline decoration-hairline underline-offset-4 hover:text-ink"
          >
            recordlab.cv
          </Link>
          )
        </p>

        <div className="mt-10 space-y-8 text-[15px] leading-relaxed text-[#D4D1CE]">
          <section className="space-y-3">
            <h2 className="font-outfit text-xl font-semibold text-ink">
              1. Overview
            </h2>
            <p>
              Record Labs is a minimalist, native music player for Windows,
              macOS, Linux, and Android. You can use core playback features
              without creating a Record Labs Cloud account. This Privacy Policy
              explains what information is handled if you choose to sign in with
              Google to enable optional{" "}
              <strong className="font-medium text-ink">
                Record Labs Cloud Sync
              </strong>{" "}
              and{" "}
              <strong className="font-medium text-ink">
                Record Labs Connect
              </strong>
              .
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-outfit text-xl font-semibold text-ink">
              2. Information We Collect
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong className="font-medium text-ink">
                  Basic Google Profile Information:
                </strong>{" "}
                When you choose &ldquo;Continue with Google&rdquo;, we request
                only basic OAuth identity scopes (<code>openid</code>,{" "}
                <code>email</code>, and <code>profile</code>). This provides
                your display name, email address, profile photo URL, and Google
                account identifier (<code>sub</code>).
              </li>
              <li>
                <strong className="font-medium text-ink">
                  Cloud Sync Data (Optional):
                </strong>{" "}
                If you enable Record Labs Cloud Sync, we store your Record Labs
                playlists, liked tracks, listening history, Recap statistics,
                search history, and non-sensitive app preferences so they stay
                synchronized across your devices.
              </li>
              <li>
                <strong className="font-medium text-ink">
                  What We Do Not Store:
                </strong>{" "}
                We do not collect your Google password, and our cloud sync
                backend explicitly strips and refuses third-party session
                cookies, authentication secrets, and device-local window
                credentials.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-outfit text-xl font-semibold text-ink">
              3. How We Use Your Information
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Authenticate your Record Labs Cloud session across desktop and
                mobile apps.
              </li>
              <li>
                Synchronize your playlists, likes, listening history, Recap, and
                app preferences across your signed-in devices.
              </li>
              <li>
                Enable device discovery and pairing for Record Labs Connect
                between devices signed in with the same account.
              </li>
            </ul>
            <p>
              We do <strong className="font-medium text-ink">not</strong> sell,
              rent, or trade your personal information, and we do{" "}
              <strong className="font-medium text-ink">not</strong> use Google
              user data for advertising, profiling, or third-party data brokers.
            </p>
          </section>

          <section className="space-y-3 rounded-xl border border-hairline bg-panel p-5">
            <h2 className="font-outfit text-xl font-semibold text-ink">
              4. Google API Services User Data Policy (Limited Use)
            </h2>
            <p>
              Record Labs&rsquo; use and transfer to any other app of
              information received from Google APIs will adhere to the{" "}
              <a
                href="https://developers.google.com/terms/api-services-user-data-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink underline decoration-hairline underline-offset-4 hover:decoration-ink"
              >
                Google API Services User Data Policy
              </a>
              , including the Limited Use requirements.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-outfit text-xl font-semibold text-ink">
              5. Security
            </h2>
            <p>
              All communication between Record Labs clients, our authentication
              API, and our cloud database is encrypted in transit via HTTPS/TLS.
              Native app sign-in uses OAuth 2.0 with PKCE S256 verification and
              one-time short-lived authorization codes. Web sessions use{" "}
              <code>HttpOnly</code>, <code>Secure</code>,{" "}
              <code>SameSite=Lax</code> cookies, and cloud records are stored in
              a managed PostgreSQL database (Neon) hosted in the United States.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-outfit text-xl font-semibold text-ink">
              6. Data Retention &amp; Deletion
            </h2>
            <p>
              You can sign out and disconnect Record Labs Cloud at any time from
              the Profile screen inside the app. Signing out revokes your local
              session token immediately. You may also revoke Google&rsquo;s
              access at any time from your{" "}
              <a
                href="https://myaccount.google.com/permissions"
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink underline decoration-hairline underline-offset-4 hover:decoration-ink"
              >
                Google Account permissions page
              </a>
              .
            </p>
            <p>
              To request permanent deletion of your Record Labs Cloud account
              and synchronized data, please open a deletion request via our
              GitHub repository issues at{" "}
              <a
                href={`https://github.com/${DESKTOP_REPO}/issues`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink underline decoration-hairline underline-offset-4 hover:decoration-ink"
              >
                github.com/{DESKTOP_REPO}/issues
              </a>
              .
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-outfit text-xl font-semibold text-ink">
              7. Changes to This Policy
            </h2>
            <p>
              If we update this Privacy Policy, we will revise the &ldquo;Last
              updated&rdquo; date at the top of this page. Continued use of
              Record Labs Cloud after changes take effect constitutes acceptance
              of the updated policy.
            </p>
          </section>
        </div>

        <div className="mt-12 border-t border-hairline pt-6 text-sm text-muted">
          <Link href="/" className="transition-colors hover:text-ink">
            &larr; Back to Record Labs home
          </Link>
          <span className="mx-3">&middot;</span>
          <Link href="/terms" className="transition-colors hover:text-ink">
            Terms of Service
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
