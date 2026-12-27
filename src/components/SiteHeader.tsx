"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { DESKTOP_REPO } from "@/lib/releases";
import { CloseIcon, MenuIcon } from "./Icons";
import { useLanguage } from "./LanguageProvider";

export function SiteHeader() {
  const pathname = usePathname();
  const { lang, setLang, t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);

  const isDownloads = pathname === "/downloads";

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-hairline bg-[#090A0C]/95 backdrop-blur-md">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-4 focus:z-50 focus:rounded-[6px] focus:bg-[#F5F3F1] focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-[#090A0C]"
      >
        {t.skipToContent}
      </a>
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 md:h-16 md:px-8">
        <Link
          href="/"
          className="flex min-h-[44px] items-center gap-2 rounded-[6px] py-1 pr-1 transition-opacity hover:opacity-90 sm:gap-2.5 sm:pr-2"
        >
          <img
            src="/record-labs-logo.png"
            alt=""
            aria-hidden="true"
            width={554}
            height={550}
            className="h-7 w-7 shrink-0 object-contain sm:h-8 sm:w-8"
          />
          <img
            src="/record-labs-wordmark.png"
            alt="Record Labs"
            width={1028}
            height={145}
            className="h-4 w-auto sm:h-5"
          />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex"
        >
          <Link
            href="/downloads"
            aria-current={isDownloads ? "page" : undefined}
            className={`font-work py-1 text-sm font-medium transition-colors ${
              isDownloads
                ? "border-b-2 border-[#FF3B30] text-ink"
                : "text-muted hover:text-ink"
            }`}
          >
            {t.nav.downloads}
          </Link>
          <Link
            href="/#features"
            className="font-work rounded-[6px] px-1 py-1 text-sm font-medium text-muted transition-colors hover:text-ink"
          >
            {t.nav.features}
          </Link>
          <Link
            href="/#changelog"
            className="font-work rounded-[6px] px-1 py-1 text-sm font-medium text-muted transition-colors hover:text-ink"
          >
            {t.nav.changelog}
          </Link>
          <a
            href={`https://github.com/${DESKTOP_REPO}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-work rounded-[6px] px-1 py-1 text-sm font-medium text-muted transition-colors hover:text-ink"
          >
            {t.nav.github}
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          <div
            role="group"
            aria-label={t.nav.langGroupLabel}
            className="inline-flex min-h-[44px] items-center rounded-[6px] border border-hairline bg-panel p-0.5 md:min-h-0"
          >
            <button
              type="button"
              onClick={() => setLang("en")}
              aria-pressed={lang === "en"}
              className={`min-h-[36px] min-w-[36px] rounded-[4px] px-2.5 py-1 text-xs font-medium transition-colors md:min-h-0 md:min-w-0 ${
                lang === "en"
                  ? "bg-elevated text-ink"
                  : "text-muted hover:text-ink"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang("id")}
              aria-pressed={lang === "id"}
              className={`min-h-[36px] min-w-[36px] rounded-[4px] px-2.5 py-1 text-xs font-medium transition-colors md:min-h-0 md:min-w-0 ${
                lang === "id"
                  ? "bg-elevated text-ink"
                  : "text-muted hover:text-ink"
              }`}
            >
              ID
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border border-hairline bg-panel px-3 text-sm font-medium text-ink transition-colors hover:bg-elevated md:hidden"
          >
            {menuOpen ? (
              <>
                <CloseIcon className="h-4 w-4" />
                <span>{t.nav.close}</span>
              </>
            ) : (
              <>
                <MenuIcon className="h-4 w-4" />
                <span>{t.nav.menu}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-hairline bg-[#0E1014] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            <Link
              href="/downloads"
              onClick={() => setMenuOpen(false)}
              className={`flex min-h-[44px] items-center rounded-[6px] px-3 text-sm font-medium ${
                isDownloads
                  ? "bg-elevated text-ink"
                  : "text-muted hover:bg-panel hover:text-ink"
              }`}
            >
              {t.nav.downloads}
            </Link>
            <Link
              href="/#features"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-[6px] px-3 text-sm font-medium text-muted hover:bg-panel hover:text-ink"
            >
              {t.nav.features}
            </Link>
            <Link
              href="/#changelog"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-[6px] px-3 text-sm font-medium text-muted hover:bg-panel hover:text-ink"
            >
              {t.nav.changelog}
            </Link>
            <a
              href={`https://github.com/${DESKTOP_REPO}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-[6px] px-3 text-sm font-medium text-muted hover:bg-panel hover:text-ink"
            >
              {t.nav.github}
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
