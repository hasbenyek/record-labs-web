"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ANDROID_RELEASES_URL,
  ANDROID_REPO,
  DESKTOP_RELEASES_URL,
  type LinuxPackage,
  type ReleaseBundle,
} from "@/lib/releases";
import { CopyCommandRow } from "./CopyCommandRow";
import { DownloadIcon, ExternalLinkIcon, RefreshIcon } from "./Icons";
import { useLanguage } from "./LanguageProvider";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

type FilterKey = "all" | "windows" | "macos" | "linux" | "android" | "ios";

const FILTER_OPTIONS: Array<{ id: FilterKey; label: string }> = [
  { id: "all", label: "All" },
  { id: "windows", label: "Windows" },
  { id: "macos", label: "macOS" },
  { id: "linux", label: "Linux" },
  { id: "android", label: "Android" },
  { id: "ios", label: "iOS" },
];

function linuxApiUrl(id: LinuxPackage["id"]): string {
  return `/api/download/linux-${id}`;
}

export function DownloadsClient({
  initialReleases,
  initialFilter = "all",
}: {
  initialReleases: ReleaseBundle;
  initialFilter?: FilterKey;
}) {
  const { t } = useLanguage();
  const [releases, setReleases] = useState<ReleaseBundle>(initialReleases);
  const [filter, setFilter] = useState<FilterKey>(initialFilter);
  const [refreshState, setRefreshState] = useState<
    "idle" | "loading" | "error"
  >("idle");

  // Background sync keeps version metadata fresh with the latest GitHub release
  useEffect(() => {
    let active = true;
    fetch("/api/releases")
      .then((res) => (res.ok ? (res.json() as Promise<ReleaseBundle>) : null))
      .then((data) => {
        if (active && data && data.source === "live") {
          setReleases(data);
        }
      })
      .catch(() => {
        // Keep initial SSR metadata
      });
    return () => {
      active = false;
    };
  }, []);

  const handleRefresh = async () => {
    setRefreshState("loading");
    try {
      const res = await fetch("/api/releases?fresh=1", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const next = (await res.json()) as ReleaseBundle;
      setReleases(next);
      setRefreshState("idle");
    } catch {
      setRefreshState("error");
    }
  };

  const showWindows = filter === "all" || filter === "windows";
  const showMacos = filter === "all" || filter === "macos";
  const showLinux = filter === "all" || filter === "linux";
  const showAndroid = filter === "all" || filter === "android";
  const showIos = filter === "all" || filter === "ios";
  const visibleCount = [
    showWindows,
    showMacos,
    showLinux,
    showAndroid,
    showIos,
  ].filter(Boolean).length;

  const formattedDate = releases.fetchedAt
    ? releases.fetchedAt.slice(0, 10)
    : "";

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="mx-auto max-w-7xl px-4 py-14 md:px-8 md:py-20">
        <div>
          <h1 className="font-outfit text-3xl font-extrabold tracking-[-0.025em] text-ink sm:text-5xl">
            {t.downloadsPage.h1}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-[1.6] text-muted sm:text-lg">
            {t.downloadsPage.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <div
              role="group"
              aria-label={t.downloadsPage.filterLabel}
              className="flex flex-wrap items-center gap-2"
            >
              {FILTER_OPTIONS.map((opt) => {
                const active = filter === opt.id;
                const label =
                  opt.id === "all" ? t.downloadsPage.filterAll : opt.label;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFilter(opt.id)}
                    aria-pressed={active}
                    className={`min-h-[44px] rounded-[6px] border px-4 py-2 text-sm font-medium transition-colors sm:min-h-[38px] ${
                      active
                        ? "border-[#F5F3F1] bg-[#F5F3F1] text-[#090A0C]"
                        : "border-hairline bg-panel text-muted hover:bg-elevated hover:text-ink"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <Link
              href="/downloads/archive"
              className="inline-flex min-h-[44px] items-center text-sm font-medium text-ink underline decoration-[#3E4452] underline-offset-4 transition-colors hover:decoration-ink sm:min-h-0"
            >
              {t.hero.seeOlderVersions}
            </Link>
          </div>
        </div>

        <div className="mt-10 divide-y divide-[#272B35] border-t border-hairline">
          {visibleCount === 0 && (
            <div className="py-12 text-center">
              <p className="text-sm text-muted">
                {t.downloadsPage.emptyFilterTitle}
              </p>
              <button
                type="button"
                onClick={() => setFilter("all")}
                className="mt-4 min-h-[44px] rounded-[6px] border border-hairline bg-elevated px-4 text-sm font-medium text-ink"
              >
                {t.downloadsPage.emptyFilterAction}
              </button>
            </div>
          )}

          {/* Windows */}
          {showWindows && (
            <section
              id="windows"
              className="grid grid-cols-1 gap-8 py-12 lg:grid-cols-12"
            >
              <div className="lg:col-span-4">
                <div className="flex items-center gap-3">
                  <h2 className="font-outfit text-2xl font-bold text-ink">
                    Windows
                  </h2>
                  <span className="rounded-[4px] border border-hairline bg-elevated px-2 py-0.5 text-xs text-muted">
                    {releases.windows.version}, {t.downloadsPage.stable}
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted">
                  {t.downloadsPage.windowsReq}
                </p>
              </div>

              <div className="lg:col-span-8">
                <div className="flex flex-col justify-between gap-6 rounded-[8px] border border-hairline bg-panel p-6 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-tech text-sm font-medium text-ink">
                        {releases.windows.msi.name}
                      </span>
                      <span className="rounded-[4px] border border-hairline bg-elevated px-1.5 py-0.5 font-mono-tech text-[11px] text-ink">
                        .msi
                      </span>
                      <span className="text-xs text-muted">
                        {releases.windows.msi.sizeLabel}
                      </span>
                    </div>
                    <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">
                      {t.downloadsPage.windowsNotes}
                    </p>
                  </div>
                  <a
                    href="/api/download/windows"
                    className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-[6px] bg-[#F5F3F1] px-5 py-2.5 text-sm font-semibold text-[#090A0C] transition-colors hover:bg-white"
                  >
                    <DownloadIcon className="h-4 w-4" />
                    <span>{t.downloadsPage.windowsCta}</span>
                  </a>
                </div>
              </div>
            </section>
          )}

          {/* macOS */}
          {showMacos && (
            <section
              id="macos"
              className="grid grid-cols-1 gap-8 py-12 lg:grid-cols-12"
            >
              <div className="lg:col-span-4">
                <div className="flex items-center gap-3">
                  <h2 className="font-outfit text-2xl font-bold text-ink">
                    macOS
                  </h2>
                  <span className="rounded-[4px] border border-hairline bg-elevated px-2 py-0.5 text-xs text-muted">
                    {releases.macos.version}, {t.downloadsPage.stable}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {t.downloadsPage.macosNotes}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
                <div className="flex flex-col justify-between gap-5 rounded-[8px] border border-hairline bg-panel p-6">
                  <div>
                    <h3 className="font-outfit text-base font-semibold text-ink">
                      {t.downloadsPage.macosArmTitle}
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="font-mono-tech text-xs text-ink">
                        {releases.macos.arm64.name}
                      </span>
                      <span className="rounded-[4px] border border-hairline bg-elevated px-1.5 py-0.5 font-mono-tech text-[11px] text-ink">
                        .dmg
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-muted">
                      {releases.macos.arm64.sizeLabel}
                    </p>
                  </div>
                  <a
                    href="/api/download/macos-arm64"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[6px] bg-[#F5F3F1] px-4 py-2.5 text-sm font-semibold text-[#090A0C] transition-colors hover:bg-white"
                  >
                    <DownloadIcon className="h-4 w-4" />
                    <span>{t.downloadsPage.macosArmCta}</span>
                  </a>
                </div>

                <div className="flex flex-col justify-between gap-5 rounded-[8px] border border-hairline bg-panel p-6">
                  <div>
                    <h3 className="font-outfit text-base font-semibold text-ink">
                      {t.downloadsPage.macosIntelTitle}
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="font-mono-tech text-xs text-ink">
                        {releases.macos.x64.name}
                      </span>
                      <span className="rounded-[4px] border border-hairline bg-elevated px-1.5 py-0.5 font-mono-tech text-[11px] text-ink">
                        .dmg
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-muted">
                      {releases.macos.x64.sizeLabel}
                    </p>
                  </div>
                  <a
                    href="/api/download/macos-x64"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[6px] border border-hairline bg-elevated px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-[#272B35]"
                  >
                    <DownloadIcon className="h-4 w-4" />
                    <span>{t.downloadsPage.macosIntelCta}</span>
                  </a>
                </div>
              </div>
            </section>
          )}

          {/* Linux */}
          {showLinux && (
            <section
              id="linux"
              className="grid grid-cols-1 gap-8 py-12 lg:grid-cols-12"
            >
              <div className="lg:col-span-4">
                <div className="flex items-center gap-3">
                  <h2 className="font-outfit text-2xl font-bold text-ink">
                    Linux
                  </h2>
                  <span className="rounded-[4px] border border-hairline bg-elevated px-2 py-0.5 text-xs text-muted">
                    {releases.linux.version}, {t.downloadsPage.stable}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {t.downloadsPage.linuxNotes}
                </p>
                {releases.linux.checksumAsset && (
                  <a
                    href="/api/download/linux-sha256"
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink underline decoration-[#3E4452] underline-offset-4 transition-colors hover:decoration-ink"
                  >
                    <span>{t.downloadsPage.linuxChecksumLink}</span>
                    <ExternalLinkIcon className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              <div className="space-y-3 lg:col-span-8">
                {releases.linux.packages.map((pkg) => (
                  <CopyCommandRow
                    key={pkg.id}
                    label={pkg.distroLabel}
                    formatTag={pkg.formatTag}
                    sizeLabel={pkg.asset.sizeLabel}
                    command={pkg.command}
                    downloadUrl={linuxApiUrl(pkg.id)}
                    downloadText={pkg.formatTag}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Android */}
          {showAndroid && (
            <section
              id="android"
              className="grid grid-cols-1 gap-8 py-12 lg:grid-cols-12"
            >
              <div className="lg:col-span-4">
                <div className="flex items-center gap-3">
                  <h2 className="font-outfit text-2xl font-bold text-ink">
                    Android
                  </h2>
                  <span className="rounded-[4px] border border-hairline bg-elevated px-2 py-0.5 text-xs text-muted">
                    {releases.android.version}, {t.downloadsPage.stable}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {t.downloadsPage.androidNotes}
                </p>
              </div>

              <div className="lg:col-span-8">
                <div className="flex flex-col justify-between gap-6 rounded-[8px] border border-hairline bg-panel p-6 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-tech text-sm font-medium text-ink">
                        {releases.android.apk.name}
                      </span>
                      <span className="rounded-[4px] border border-hairline bg-elevated px-1.5 py-0.5 font-mono-tech text-[11px] text-ink">
                        .apk
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-muted">
                      {releases.android.apk.sizeLabel}
                    </p>
                    {releases.android.checksumAsset && (
                      <p className="mt-1 font-mono-tech text-xs text-muted">
                        {releases.android.checksumAsset.name}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 flex-col gap-2.5 sm:min-w-[220px]">
                    <a
                      href="/api/download/android"
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[6px] bg-[#F5F3F1] px-5 py-2.5 text-sm font-semibold text-[#090A0C] transition-colors hover:bg-white"
                    >
                      <DownloadIcon className="h-4 w-4" />
                      <span>{t.downloadsPage.androidCta}</span>
                    </a>
                    {releases.android.checksumAsset && (
                      <a
                        href="/api/download/android-sha256"
                        className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-hairline bg-elevated px-4 py-2 text-xs font-medium text-ink transition-colors hover:bg-[#272B35]"
                      >
                        {t.downloadsPage.androidChecksumCta}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* iOS (Coming soon) */}
          {showIos && (
            <section
              id="ios"
              className="grid grid-cols-1 gap-8 py-12 lg:grid-cols-12"
            >
              <div className="lg:col-span-4">
                <div className="flex items-center gap-3">
                  <h2 className="font-outfit text-2xl font-bold text-ink">
                    iOS
                  </h2>
                  <span className="whitespace-nowrap rounded-[4px] border border-[#3E4452] bg-elevated px-2 py-0.5 text-xs font-medium text-ink">
                    {t.downloadsPage.comingSoon}
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted">
                  {t.downloadsPage.iosNotes}
                </p>
              </div>

              <div className="lg:col-span-8">
                <div className="flex flex-col justify-between gap-6 rounded-[8px] border border-hairline bg-elevated p-6 sm:flex-row sm:items-center">
                  <p className="max-w-lg text-sm leading-relaxed text-muted">
                    {t.downloadsPage.iosDetail}
                  </p>
                  <div className="flex shrink-0 flex-col gap-2">
                    <button
                      type="button"
                      disabled
                      aria-disabled="true"
                      className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[#3E4452] bg-panel px-4 py-2 text-xs font-medium text-muted"
                    >
                      {t.downloadsPage.iosActionDisabled}
                    </button>
                    <a
                      href={`https://github.com/${ANDROID_REPO}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[36px] items-center justify-center gap-1 text-xs font-medium text-muted transition-colors hover:text-ink"
                    >
                      <span>{t.downloadsPage.iosRepoLink}</span>
                      <ExternalLinkIcon className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Live Metadata / Loading / Fallback Strip */}
        <div
          role="status"
          aria-live="polite"
          className="mt-8 flex flex-col justify-between gap-4 rounded-[8px] border border-hairline bg-panel p-5 lg:flex-row lg:items-center"
        >
          <div>
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  refreshState === "error"
                    ? "bg-[#A1A6B3]"
                    : releases.source === "live"
                      ? "bg-[#FF3B30]"
                      : "bg-[#A1A6B3]"
                }`}
              />
              <span className="text-sm font-medium text-ink">
                {refreshState === "loading"
                  ? t.downloadsPage.statusLoading
                  : refreshState === "error"
                    ? t.downloadsPage.statusError
                    : releases.source === "live"
                      ? t.downloadsPage.statusLive
                      : t.downloadsPage.statusFallback}
              </span>
              {formattedDate && (
                <span className="font-mono-tech text-xs text-muted">
                  {t.downloadsPage.updatedAt(formattedDate)}
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs text-muted">
              {t.downloadsPage.statusHint}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshState === "loading"}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border border-hairline bg-elevated px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-[#272B35] sm:min-h-[38px]"
            >
              <RefreshIcon className="h-3.5 w-3.5" />
              <span>
                {refreshState === "loading"
                  ? t.downloadsPage.refreshingBtn
                  : t.downloadsPage.refreshBtn}
              </span>
            </button>
            <a
              href={DESKTOP_RELEASES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[6px] border border-hairline bg-studio px-3.5 py-2 text-xs font-medium text-muted transition-colors hover:text-ink sm:min-h-[38px]"
            >
              <span>{t.downloadsPage.fallbackDesktop}</span>
              <ExternalLinkIcon className="h-3 w-3" />
            </a>
            <a
              href={ANDROID_RELEASES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[6px] border border-hairline bg-studio px-3.5 py-2 text-xs font-medium text-muted transition-colors hover:text-ink sm:min-h-[38px]"
            >
              <span>{t.downloadsPage.fallbackAndroid}</span>
              <ExternalLinkIcon className="h-3 w-3" />
            </a>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
