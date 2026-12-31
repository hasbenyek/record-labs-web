import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { DESKTOP_REPO } from "@/lib/releases";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms governing the use of the Record Labs music player, website, and optional Record Labs Cloud sync services.",
  alternates: {
    canonical: "/terms",
  },
};

export default function TermsPage() {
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
          Terms of Service
        </h1>
        <p className="mt-3 text-sm text-muted">
          Last updated: December 31, 2026 &middot; Applies to{" "}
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
              1. Acceptance of Terms
            </h2>
            <p>
              By downloading, installing, or using Record Labs on desktop,
              mobile, or via{" "}
              <Link
                href="/"
                className="underline decoration-hairline underline-offset-4 hover:text-ink"
              >
                recordlab.cv
              </Link>
              , including optional Record Labs Cloud synchronization, you agree
              to these Terms of Service and our{" "}
              <Link
                href="/privacy"
                className="text-ink underline decoration-hairline underline-offset-4 hover:decoration-ink"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-outfit text-xl font-semibold text-ink">
              2. Description of Service
            </h2>
            <p>
              Record Labs is a free, lightweight music player built with Rust
              for Windows, macOS, Linux, and Android. Optional Record Labs Cloud
              accounts allow you to synchronize playlists, likes, listening
              history, Recap data, and app preferences across your own devices.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-outfit text-xl font-semibold text-ink">
              3. Accounts &amp; Acceptable Use
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                You are responsible for maintaining the security of any Google
                account or device used to access Record Labs Cloud.
              </li>
              <li>
                You agree not to abuse, disrupt, reverse-engineer for malicious
                purposes, or place unreasonable automated load on our
                authentication or synchronization endpoints.
              </li>
              <li>
                Third-party services accessed through the app remain subject to
                their own respective terms and policies.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-outfit text-xl font-semibold text-ink">
              4. Service Availability &amp; Disclaimer
            </h2>
            <p>
              Record Labs and Record Labs Cloud are provided on an &ldquo;as
              is&rdquo; and &ldquo;as available&rdquo; basis without warranties
              of any kind. We may modify, suspend, or discontinue cloud features
              at any time, including during maintenance or hosting migrations,
              and encourage keeping local backups of critical playlists.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-outfit text-xl font-semibold text-ink">
              5. Limitation of Liability
            </h2>
            <p>
              To the maximum extent permitted by applicable law, the Record Labs
              maintainers shall not be liable for any indirect, incidental, or
              consequential damages, or loss of data arising from your use of
              the software or cloud services.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-outfit text-xl font-semibold text-ink">
              6. Contact
            </h2>
            <p>
              Questions about these Terms or Record Labs Cloud can be submitted
              via{" "}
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
        </div>

        <div className="mt-12 border-t border-hairline pt-6 text-sm text-muted">
          <Link href="/" className="transition-colors hover:text-ink">
            &larr; Back to Record Labs home
          </Link>
          <span className="mx-3">&middot;</span>
          <Link href="/privacy" className="transition-colors hover:text-ink">
            Privacy Policy
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
