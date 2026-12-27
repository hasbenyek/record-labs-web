"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  DESKTOP_RELEASES_URL,
  type LinuxPackage,
  type ReleaseBundle,
} from "@/lib/releases";
import { CopyCommandRow } from "./CopyCommandRow";
import { HeroPlayerPreview } from "./HeroPlayerPreview";
import { DownloadIcon, ExternalLinkIcon, TerminalIcon } from "./Icons";
import { useLanguage } from "./LanguageProvider";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

type OsKey = "windows" | "macos" | "linux" | "android" | "ios";

const OS_TABS: Array<{ id: OsKey; label: string }> = [
  { id: "windows", label: "Windows" },
  { id: "macos", label: "macOS" },
  { id: "linux", label: "Linux" },
  { id: "android", label: "Android" },
  { id: "ios", label: "iOS" },
];

function linuxApiUrl(id: LinuxPackage["id"]): string {
  return `/api/download/linux-${id}`;
}

export function HomeClient({
  releases: initialReleases,
}: {
  releases: ReleaseBundle;
}) {
  const { t } = useLanguage();
  const [releases, setReleases] = useState<ReleaseBundle>(initialReleases);
  const [selectedOs, setSelectedOs] = useState<OsKey>("windows");
  const [linuxDrawerOpen, setLinuxDrawerOpen] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent.toLowerCase();
    if (ua.includes("android")) {
      setSelectedOs("android");
    } else if (ua.includes("macintosh") || ua.includes("mac os x")) {
      if (!ua.includes("iphone") && !ua.includes("ipad")) {
        setSelectedOs("macos");
      }
    } else if (ua.includes("linux") && !ua.includes("cros")) {
      setSelectedOs("linux");
    }
  }, []);

  // Keep version labels & MB sizes synchronized with the latest GitHub release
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
        // Keep server-rendered metadata on transient network failures
      });
    return () => {
      active = false;
    };
  }, []);

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setSelectedOs(OS_TABS[(index + 1) % OS_TABS.length].id);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setSelectedOs(OS_TABS[(index - 1 + OS_TABS.length) % OS_TABS.length].id);
    }
  };

  const renderHeroLinks = () => (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
      <Link
        href="/downloads"
        className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] px-1 py-2 text-sm font-medium text-muted transition-colors hover:text-ink"
      >
        {t.hero.allPlatforms}
      </Link>
      <Link
        href="/downloads/archive"
        className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] px-1 py-2 text-sm font-medium text-muted underline decoration-[#3E4452] underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
      >
        {t.hero.seeOlderVersions}
      </Link>
    </div>
  );

  const renderHeroCta = () => {
    if (selectedOs === "ios") {
      return (
        <>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="inline-flex min-h-[48px] items-center justify-center rounded-[6px] border border-[#3E4452] bg-elevated px-5 py-3 text-sm font-semibold text-muted"
            >
              {t.hero.iosComingSoon}
            </button>
            {renderHeroLinks()}
          </div>
          <p className="mt-3 text-xs text-muted">{t.hero.iosMeta}</p>
        </>
      );
    }

    if (selectedOs === "macos") {
      return (
        <>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <a
              href="/api/download/macos-arm64"
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[6px] bg-[#F5F3F1] px-5 py-3 text-sm font-semibold text-[#090A0C] transition-colors hover:bg-white"
            >
              <DownloadIcon className="h-4 w-4" />
              <span>{t.hero.downloadMacArm}</span>
            </a>
            <a
              href="/api/download/macos-x64"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[6px] border border-hairline bg-elevated px-4 py-3 text-sm font-medium text-ink transition-colors hover:bg-[#272B35]"
            >
              <DownloadIcon className="h-4 w-4" />
              <span>{t.hero.downloadMacIntel}</span>
            </a>
          </div>
          <div className="mt-2">{renderHeroLinks()}</div>
          <p className="mt-2 text-xs text-muted">
            {t.hero.macosMeta(
              releases.macos.version,
              releases.macos.arm64.sizeLabel,
              releases.macos.x64.sizeLabel
            )}
          </p>
        </>
      );
    }

    if (selectedOs === "linux") {
      return (
        <>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <Link
              href="/downloads?os=linux"
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[6px] bg-[#F5F3F1] px-5 py-3 text-sm font-semibold text-[#090A0C] transition-colors hover:bg-white"
            >
              <TerminalIcon className="h-4 w-4" />
              <span>{t.hero.downloadLinux}</span>
            </Link>
            {renderHeroLinks()}
          </div>
          <p className="mt-3 text-xs text-muted">
            {t.hero.linuxMeta(releases.linux.version)}
          </p>
        </>
      );
    }

    if (selectedOs === "android") {
      return (
        <>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <a
              href="/api/download/android"
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[6px] bg-[#F5F3F1] px-5 py-3 text-sm font-semibold text-[#090A0C] transition-colors hover:bg-white"
            >
              <DownloadIcon className="h-4 w-4" />
              <span>{t.hero.downloadAndroid}</span>
            </a>
            {renderHeroLinks()}
          </div>
          <p className="mt-3 text-xs text-muted">
            {t.hero.androidMeta(
              releases.android.version,
              releases.android.apk.sizeLabel
            )}
          </p>
        </>
      );
    }

    return (
      <>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
          <a
            href="/api/download/windows"
            className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[6px] bg-[#F5F3F1] px-5 py-3 text-sm font-semibold text-[#090A0C] transition-colors hover:bg-white"
          >
            <DownloadIcon className="h-4 w-4" />
            <span>{t.hero.downloadWindows}</span>
          </a>
          {renderHeroLinks()}
        </div>
        <p className="mt-3 text-xs text-muted">
          {t.hero.windowsMeta(
            releases.windows.version,
            releases.windows.msi.sizeLabel
          )}
        </p>
      </>
    );
  };

  return (
    <>
      <SiteHeader />
      <main id="main-content">
        {/* Hero Section (asymmetric split, generous whitespace, no eyebrow pill) */}
        <section className="mx-auto max-w-7xl px-4 pt-12 pb-16 md:px-8 md:pt-20 md:pb-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <h1 className="font-outfit text-4xl font-extrabold leading-[1.08] tracking-[-0.025em] text-ink sm:text-5xl">
                {t.hero.h1}
              </h1>
              <p className="mt-6 max-w-xl text-base leading-[1.6] text-muted sm:text-lg">
                {t.hero.body}
              </p>

              {renderHeroCta()}

              <div className="mt-8 border-b border-hairline">
                <div
                  role="tablist"
                  aria-label={t.hero.osTabListLabel}
                  className="flex items-center gap-6 overflow-x-auto"
                >
                  {OS_TABS.map((tab, idx) => {
                    const active = selectedOs === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        tabIndex={active ? 0 : -1}
                        onClick={() => setSelectedOs(tab.id)}
                        onKeyDown={(e) => handleTabKeyDown(e, idx)}
                        className={`min-h-[44px] whitespace-nowrap border-b-2 pb-2.5 text-sm font-medium transition-colors ${
                          active
                            ? "border-[#FF3B30] text-ink"
                            : "border-transparent text-muted hover:text-ink"
                        }`}
                      >
                        {tab.label}
                        {tab.id === "ios" && (
                          <span className="ml-2 rounded-[4px] border border-[#3E4452] bg-elevated px-1.5 py-0.5 text-[11px] font-normal text-muted">
                            {t.hero.comingSoonTag}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroPlayerPreview />
            </div>
          </div>
        </section>

        {/* Cross-Platform Download Ledger (5 platforms: Windows, macOS, Linux, Android, iOS) */}
        <section id="downloads" className="border-t border-hairline bg-studio">
          <div className="mx-auto max-w-7xl px-4 py-16 md:px-8 md:py-20">
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-outfit text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  {t.downloadsSection.heading}
                </h2>
                <p className="mt-2 text-sm text-muted">
                  {t.downloadsSection.sub(releases.source === "live")}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-5 text-sm font-medium">
                <Link
                  href="/downloads/archive"
                  className="text-ink underline decoration-[#3E4452] underline-offset-4 transition-colors hover:decoration-ink"
                >
                  {t.hero.seeOlderVersions}
                </Link>
                <Link
                  href="/downloads"
                  className="text-muted transition-colors hover:text-ink"
                >
                  {t.downloadsSection.fullGuideLink}
                </Link>
                <a
                  href={DESKTOP_RELEASES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-ink"
                >
                  <span>{t.downloadsSection.githubReleases}</span>
                  <ExternalLinkIcon className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <div className="divide-y divide-[#272B35] border-t border-b border-hairline">
              {/* Row 1: Windows */}
              <div className="grid grid-cols-1 items-center gap-4 py-5 lg:grid-cols-12">
                <div className="flex items-center gap-3 lg:col-span-2">
                  <span className="font-outfit text-base font-semibold text-ink">
                    Windows
                  </span>
                  <span className="rounded-[4px] border border-hairline bg-elevated px-2 py-0.5 text-xs text-muted">
                    {releases.windows.version}
                  </span>
                </div>
                <div className="text-sm text-ink lg:col-span-4">
                  <span className="rounded-[4px] border border-hairline bg-panel px-1.5 py-0.5 font-mono-tech text-xs">
                    {releases.windows.msi.name}
                  </span>
                  <span className="ml-2 text-muted">
                    {releases.windows.msi.sizeLabel}
                  </span>
                </div>
                <div className="text-sm text-muted lg:col-span-3">
                  {t.downloadsSection.windowsDesc}
                </div>
                <div className="flex lg:col-span-3 lg:justify-end">
                  <a
                    href="/api/download/windows"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] bg-[#F5F3F1] px-4 py-2 text-xs font-semibold text-[#090A0C] transition-colors hover:bg-white sm:min-h-[40px]"
                  >
                    <DownloadIcon className="h-3.5 w-3.5" />
                    <span>{t.downloadsSection.downloadMsi}</span>
                  </a>
                </div>
              </div>

              {/* Row 2: macOS */}
              <div className="grid grid-cols-1 items-center gap-4 py-5 lg:grid-cols-12">
                <div className="flex items-center gap-3 lg:col-span-2">
                  <span className="font-outfit text-base font-semibold text-ink">
                    macOS
                  </span>
                  <span className="rounded-[4px] border border-hairline bg-elevated px-2 py-0.5 text-xs text-muted">
                    {releases.macos.version}
                  </span>
                </div>
                <div className="space-y-1.5 text-sm text-ink lg:col-span-4">
                  <div>
                    <span className="rounded-[4px] border border-hairline bg-panel px-1.5 py-0.5 font-mono-tech text-xs">
                      {releases.macos.arm64.name}
                    </span>
                    <span className="ml-2 text-xs text-muted">
                      {releases.macos.arm64.sizeLabel}
                    </span>
                  </div>
                  <div>
                    <span className="rounded-[4px] border border-hairline bg-panel px-1.5 py-0.5 font-mono-tech text-xs">
                      {releases.macos.x64.name}
                    </span>
                    <span className="ml-2 text-xs text-muted">
                      {releases.macos.x64.sizeLabel}
                    </span>
                  </div>
                </div>
                <div className="text-sm text-muted lg:col-span-3">
                  {t.downloadsSection.macosDesc}
                </div>
                <div className="flex flex-wrap gap-2 lg:col-span-3 lg:justify-end">
                  <a
                    href="/api/download/macos-arm64"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[6px] border border-hairline bg-elevated px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-[#272B35] sm:min-h-[40px]"
                  >
                    <DownloadIcon className="h-3.5 w-3.5" />
                    <span>{t.downloadsSection.macArmShort}</span>
                  </a>
                  <a
                    href="/api/download/macos-x64"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[6px] border border-hairline bg-elevated px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-[#272B35] sm:min-h-[40px]"
                  >
                    <DownloadIcon className="h-3.5 w-3.5" />
                    <span>{t.downloadsSection.macIntelShort}</span>
                  </a>
                </div>
              </div>

              {/* Row 3: Linux */}
              <div className="py-5">
                <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-12">
                  <div className="flex items-center gap-3 lg:col-span-2">
                    <span className="font-outfit text-base font-semibold text-ink">
                      Linux
                    </span>
                    <span className="rounded-[4px] border border-hairline bg-elevated px-2 py-0.5 text-xs text-muted">
                      {releases.linux.version}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs lg:col-span-4">
                    {releases.linux.packages.map((pkg) => (
                      <span
                        key={pkg.id}
                        className="rounded-[4px] border border-hairline bg-panel px-1.5 py-0.5 font-mono-tech text-ink"
                      >
                        {pkg.formatTag} ({pkg.asset.sizeLabel})
                      </span>
                    ))}
                    {releases.linux.checksumAsset && (
                      <a
                        href="/api/download/linux-sha256"
                        className="rounded-[4px] border border-hairline bg-panel px-1.5 py-0.5 font-mono-tech text-muted transition-colors hover:text-ink"
                      >
                        {releases.linux.checksumAsset.name}
                      </a>
                    )}
                  </div>
                  <div className="text-sm text-muted lg:col-span-3">
                    {t.downloadsSection.linuxDesc}
                  </div>
                  <div className="flex lg:col-span-3 lg:justify-end">
                    <button
                      type="button"
                      onClick={() => setLinuxDrawerOpen((prev) => !prev)}
                      aria-expanded={linuxDrawerOpen}
                      aria-controls="linux-commands-drawer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border border-hairline bg-elevated px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-[#272B35] sm:min-h-[40px]"
                    >
                      <TerminalIcon className="h-3.5 w-3.5" />
                      <span>
                        {linuxDrawerOpen
                          ? t.downloadsSection.hideLinuxCommands
                          : t.downloadsSection.viewLinuxCommands}
                      </span>
                    </button>
                  </div>
                </div>

                {linuxDrawerOpen && (
                  <div
                    id="linux-commands-drawer"
                    className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2"
                  >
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
                )}
              </div>

              {/* Row 4: Android */}
              <div className="grid grid-cols-1 items-center gap-4 py-5 lg:grid-cols-12">
                <div className="flex items-center gap-3 lg:col-span-2">
                  <span className="font-outfit text-base font-semibold text-ink">
                    Android
                  </span>
                  <span className="rounded-[4px] border border-hairline bg-elevated px-2 py-0.5 text-xs text-muted">
                    {releases.android.version}
                  </span>
                </div>
                <div className="text-sm text-ink lg:col-span-4">
                  <span className="rounded-[4px] border border-hairline bg-panel px-1.5 py-0.5 font-mono-tech text-xs">
                    {releases.android.apk.name}
                  </span>
                  <span className="ml-2 text-muted">
                    {releases.android.apk.sizeLabel}
                  </span>
                  {releases.android.checksumAsset && (
                    <a
                      href="/api/download/android-sha256"
                      className="ml-2 font-mono-tech text-xs text-muted underline decoration-[#3E4452] underline-offset-4 hover:text-ink"
                    >
                      {t.downloadsSection.checksumLabel}
                    </a>
                  )}
                </div>
                <div className="text-sm text-muted lg:col-span-3">
                  {t.downloadsSection.androidDesc}
                </div>
                <div className="flex lg:col-span-3 lg:justify-end">
                  <a
                    href="/api/download/android"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border border-hairline bg-elevated px-4 py-2 text-xs font-medium text-ink transition-colors hover:bg-[#272B35] sm:min-h-[40px]"
                  >
                    <DownloadIcon className="h-3.5 w-3.5" />
                    <span>{t.downloadsSection.downloadApk}</span>
                  </a>
                </div>
              </div>

              {/* Row 5: iOS (Coming soon) */}
              <div className="grid grid-cols-1 items-center gap-4 py-5 lg:grid-cols-12">
                <div className="flex flex-wrap items-center gap-3 lg:col-span-3">
                  <span className="font-outfit text-base font-semibold text-ink">
                    iOS
                  </span>
                  <span className="whitespace-nowrap rounded-[4px] border border-[#3E4452] bg-elevated px-2 py-0.5 text-xs font-medium text-ink">
                    {t.downloadsSection.comingSoon}
                  </span>
                </div>
                <div className="text-sm text-muted lg:col-span-6">
                  {t.downloadsSection.iosDesc}
                </div>
                <div className="flex lg:col-span-3 lg:justify-end">
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="inline-flex min-h-[44px] items-center rounded-[6px] border border-hairline bg-panel px-4 py-2 text-xs font-medium text-muted sm:min-h-[40px]"
                  >
                    {t.downloadsSection.comingSoon}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Product Capabilities (#features) */}
        <section id="features" className="border-t border-hairline bg-studio">
          <div className="mx-auto max-w-7xl px-4 py-16 md:px-8 md:py-20">
            <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-0">
              <div className="md:border-r md:border-hairline md:pr-12">
                <h2 className="font-outfit text-xl font-bold text-ink">
                  {t.features.listenHeading}
                </h2>
                <p className="mt-3 max-w-md text-sm leading-[1.65] text-muted sm:text-base">
                  {t.features.listenBody}
                </p>
              </div>
              <div className="md:pl-12">
                <h2 className="font-outfit text-xl font-bold text-ink">
                  {t.features.connectHeading}
                </h2>
                <p className="mt-3 max-w-md text-sm leading-[1.65] text-muted sm:text-base">
                  {t.features.connectBody}
                </p>
              </div>
            </div>

            <div className="mt-16">
              <h2 className="font-outfit mb-6 text-lg font-bold text-ink">
                {t.features.specsHeading}
              </h2>
              <div className="divide-y divide-[#272B35] border-t border-b border-hairline">
                {t.features.specs.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-1 gap-2 py-4 md:grid-cols-12 md:gap-6"
                  >
                    <div className="text-sm font-medium text-ink md:col-span-4">
                      {row.label}
                    </div>
                    <div className="text-sm leading-relaxed text-muted md:col-span-8">
                      {row.detail}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Recent Releases (#changelog) */}
        <section id="changelog" className="border-t border-hairline bg-studio">
          <div className="mx-auto max-w-7xl px-4 py-16 md:px-8 md:py-20">
            <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <h2 className="font-outfit text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                {t.changelog.heading}
              </h2>
              <div className="flex flex-wrap items-center gap-5 text-sm font-medium">
                <Link
                  href="/downloads/archive"
                  className="text-ink underline decoration-[#3E4452] underline-offset-4 transition-colors hover:decoration-ink"
                >
                  {t.hero.seeOlderVersions}
                </Link>
                <a
                  href={DESKTOP_RELEASES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-ink"
                >
                  <span>{t.changelog.viewAll}</span>
                  <ExternalLinkIcon className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <div className="divide-y divide-[#272B35] border-t border-b border-hairline">
              {releases.changelog.map((entry) => (
                <div
                  key={entry.id}
                  className="grid grid-cols-1 gap-3 py-5 md:grid-cols-12 md:gap-6"
                >
                  <div className="flex items-center gap-2.5 md:col-span-3">
                    <span className="font-outfit text-base font-semibold text-ink">
                      {entry.platform === "desktop"
                        ? t.changelog.desktopLabel
                        : t.changelog.androidLabel}
                    </span>
                    <span className="rounded-[4px] border border-hairline bg-panel px-1.5 py-0.5 font-mono-tech text-xs text-muted">
                      {entry.version}
                    </span>
                  </div>
                  <div className="md:col-span-7">
                    <p className="text-sm text-ink">{entry.summary}</p>
                    {entry.highlights.length > 0 && (
                      <ul className="mt-2 space-y-1 text-sm text-muted">
                        {entry.highlights.map((item) => (
                          <li key={item}>- {item}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="flex md:col-span-2 md:justify-end">
                    <a
                      href={entry.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-fit items-center gap-1 text-xs font-medium text-muted transition-colors hover:text-ink"
                    >
                      <span>GitHub</span>
                      <ExternalLinkIcon className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
