"use client";

import Link from "next/link";
import {
  ANDROID_REPO,
  DESKTOP_REPO,
  LISTEN_SERVER_REPO,
} from "@/lib/releases";
import { useLanguage } from "./LanguageProvider";

export function SiteFooter() {
  const { lang, toggleLang, t } = useLanguage();

  return (
    <footer className="border-t border-hairline bg-studio">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-10 md:flex-row md:items-center md:px-8">
        <div className="flex items-start gap-3">
          <img
            src="/record-labs-logo.png"
            alt=""
            aria-hidden="true"
            width={554}
            height={550}
            className="h-7 w-7 shrink-0 object-contain sm:h-8 sm:w-8"
          />
          <p className="max-w-md text-sm leading-relaxed text-muted">
            {t.footer.tagline}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <Link
            href="/downloads"
            className="min-h-[44px] inline-flex items-center text-muted transition-colors hover:text-ink md:min-h-0"
          >
            {t.footer.downloads}
          </Link>
          <Link
            href="/downloads/archive"
            className="min-h-[44px] inline-flex items-center text-muted transition-colors hover:text-ink md:min-h-0"
          >
            {t.footer.olderVersions}
          </Link>
          <a
            href={`https://github.com/${DESKTOP_REPO}`}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center text-muted transition-colors hover:text-ink md:min-h-0"
          >
            {t.footer.desktopRepo}
          </a>
          <a
            href={`https://github.com/${ANDROID_REPO}`}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center text-muted transition-colors hover:text-ink md:min-h-0"
          >
            {t.footer.mobileRepo}
          </a>
          <a
            href={`https://github.com/${LISTEN_SERVER_REPO}`}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center text-muted transition-colors hover:text-ink md:min-h-0"
          >
            {t.footer.listenServer}
          </a>
          <Link
            href="/privacy"
            className="min-h-[44px] inline-flex items-center text-muted transition-colors hover:text-ink md:min-h-0"
          >
            Privacy Policy
          </Link>
          <Link
            href="/terms"
            className="min-h-[44px] inline-flex items-center text-muted transition-colors hover:text-ink md:min-h-0"
          >
            Terms
          </Link>
          <button
            type="button"
            onClick={toggleLang}
            className="min-h-[44px] inline-flex items-center rounded-[4px] border border-hairline bg-panel px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:bg-elevated md:min-h-0"
          >
            {lang === "en" ? "EN / ID" : "ID / EN"}
          </button>
        </div>
      </div>
    </footer>
  );
}
