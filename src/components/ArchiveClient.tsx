"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ANDROID_RELEASES_URL,
  DESKTOP_RELEASES_URL,
  type ArchiveAssetCategory,
  type ArchiveBundle,
  type ArchivePlatform,
} from "@/lib/releases";
import {
  ChevronLeftIcon,
  DownloadIcon,
  ExternalLinkIcon,
  RefreshIcon,
} from "./Icons";
import { useLanguage } from "./LanguageProvider";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

type FilterKey = "all" | ArchivePlatform;

const FILTER_OPTIONS: Array<{ id: FilterKey; label: string }> = [
  { id: "all", label: "All" },
  { id: "windows", label: "Windows" },
  { id: "linux", label: "Linux" },
  { id: "android", label: "Android" },
  { id: "macos", label: "macOS" },
];

const PLATFORM_LABELS: Record<ArchivePlatform, string> = {
  windows: "Windows",
  linux: "Linux",
  android: "Android",
  macos: "macOS",
};

function categoryLabel(category: ArchiveAssetCategory, checksumLabel: string): string {
  if (category === "checksum") return checksumLabel;
  return PLATFORM_LABELS[category];
}

export function ArchiveClient({
  initialArchive,
}: {
  initialArchive: ArchiveBundle;
}) {
  const { t } = useLanguage();
  const [archive, setArchive] = useState<ArchiveBundle>(initialArchive);
  const [platformFilter, setPlatformFilter] = useState<FilterKey>("all");
  const [query, setQuery] = useState("");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [refreshState, setRefreshState] = useState<
    "idle" | "loading" | "error"
  >("idle");

  const handleRefresh = async () => {
    setRefreshState("loading");
    try {
      const res = await fetch("/api/releases/archive?fresh=1", {
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const next = (await res.json()) as ArchiveBundle;
      setArchive(next);
      setRefreshState("idle");
    } catch {
      setRefreshState("error");
    }
  };

  const toggleNotes = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredReleases = useMemo(() => {
    const q = query.trim().toLowerCase();
    return archive.releases.filter((rel) => {
      if (platformFilter !== "all" && !rel.platforms.includes(platformFilter)) {
        return false;
      }
      if (!q) return true;
      if (rel.tagName.toLowerCase().includes(q)) return true;
      if (rel.title.toLowerCase().includes(q)) return true;
      if (rel.platforms.some((p) => p.includes(q))) return true;
      return rel.assets.some((a) => a.name.toLowerCase().includes(q));
    });
  }, [archive.releases, platformFilter, query]);

  const formattedDate = archive.fetchedAt ? archive.fetchedAt.slice(0, 10) : "";

  return (
    <>
      <SiteHeader />
      <main
        id="main-content"
        className="mx-auto max-w-7xl px-4 py-12 md:px-8 md:py-16"
      >
        <div>
          <Link
            href="/downloads"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-ink md:min-h-0"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            <span>{t.archivePage.backToLatest}</span>
          </Link>

          <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-outfit text-3xl font-extrabold tracking-[-0.025em] text-ink sm:text-5xl">
                {t.archivePage.h1}
              </h1>
              <p className="mt-3 max-w-2xl text-base leading-[1.6] text-muted sm:text-lg">
                {t.archivePage.subtitle}
              </p>
            </div>
            <span className="shrink-0 font-mono-tech text-xs text-muted">
              {t.archivePage.releasesCount(filteredReleases.length)}
            </span>
          </div>

          {/* Filter & Search Toolbar */}
          <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div
              role="group"
              aria-label={t.archivePage.filterLabel}
              className="flex flex-wrap items-center gap-2"
            >
              {FILTER_OPTIONS.map((opt) => {
                const active = platformFilter === opt.id;
                const label =
                  opt.id === "all" ? t.archivePage.filterAll : opt.label;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPlatformFilter(opt.id)}
                    aria-pressed={active}
                    className={`min-h-[44px] rounded-[6px] border px-3.5 py-2 text-sm font-medium transition-colors sm:min-h-[38px] ${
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

            <div className="w-full lg:max-w-sm">
              <label
                htmlFor="archive-search"
                className="mb-1.5 block text-xs font-medium text-muted"
              >
                {t.archivePage.searchLabel}
              </label>
              <input
                id="archive-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.archivePage.searchPlaceholder}
                className="min-h-[44px] w-full rounded-[6px] border border-hairline bg-panel px-3.5 py-2 text-sm text-ink placeholder:text-[#A1A6B3]/60 sm:min-h-[38px]"
              />
            </div>
          </div>
        </div>

        {/* Release Ledger */}
        <div className="mt-10 divide-y divide-[#272B35] border-t border-b border-hairline">
          {filteredReleases.length === 0 ? (
            <div className="py-14 text-center">
              <p className="text-sm text-muted">{t.archivePage.emptyTitle}</p>
              <button
                type="button"
                onClick={() => {
                  setPlatformFilter("all");
                  setQuery("");
                }}
                className="mt-4 inline-flex min-h-[44px] items-center rounded-[6px] border border-hairline bg-elevated px-4 text-sm font-medium text-ink transition-colors hover:bg-[#272B35]"
              >
                {t.archivePage.emptyReset}
              </button>
            </div>
          ) : (
            filteredReleases.map((rel) => {
              const isLatest = rel.isLatestForPlatform.length > 0;
              const notesOpen = Boolean(expandedIds[rel.id]);
              const visibleAssets =
                platformFilter === "all"
                  ? rel.assets
                  : rel.assets.filter(
                      (a) =>
                        a.category === platformFilter ||
                        a.category === "checksum"
                    );

              return (
                <article key={rel.id} className="py-7">
                  <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="font-outfit text-xl font-bold text-ink">
                          {rel.title}
                        </h2>
                        <span className="rounded-[4px] border border-hairline bg-panel px-2 py-0.5 font-mono-tech text-xs text-muted">
                          {rel.tagName}
                        </span>
                        {isLatest && (
                          <span className="rounded-[4px] bg-[#C81E1E] px-2 py-0.5 text-xs font-medium text-white">
                            {t.archivePage.latestTag}
                          </span>
                        )}
                        {rel.prerelease && (
                          <span className="rounded-[4px] border border-[#3E4452] bg-elevated px-2 py-0.5 text-xs font-medium text-ink">
                            {t.archivePage.prereleaseTag}
                          </span>
                        )}
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                        {rel.publishedAt && (
                          <time dateTime={rel.publishedAt}>
                            {rel.publishedAt.slice(0, 10)}
                          </time>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>
                          {rel.platforms
                            .map((p) => PLATFORM_LABELS[p])
                            .join(", ")}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {rel.notes.length > 0 && (
                        <button
                          type="button"
                          onClick={() => toggleNotes(rel.id)}
                          aria-expanded={notesOpen}
                          className="inline-flex min-h-[44px] items-center rounded-[6px] border border-hairline bg-panel px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-elevated sm:min-h-[34px]"
                        >
                          {notesOpen
                            ? t.archivePage.hideNotes
                            : t.archivePage.showNotes}
                        </button>
                      )}
                      <a
                        href={rel.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[6px] border border-hairline bg-panel px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:text-ink sm:min-h-[34px]"
                      >
                        <span>{t.archivePage.viewOnGithub}</span>
                        <ExternalLinkIcon className="h-3 w-3" />
                      </a>
                    </div>
                  </div>

                  {notesOpen && rel.notes.length > 0 && (
                    <ul className="mt-4 space-y-1.5 rounded-[6px] border border-hairline bg-panel p-4 text-sm text-muted">
                      {rel.notes.map((line) => (
                        <li key={line}>- {line}</li>
                      ))}
                    </ul>
                  )}

                  {visibleAssets.length === 0 ? (
                    <p className="mt-4 text-xs text-muted">
                      {t.archivePage.noAssets}
                    </p>
                  ) : (
                    <ul className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-2">
                      {visibleAssets.map((asset) => (
                        <li
                          key={asset.url}
                          className="flex items-center justify-between gap-3 rounded-[6px] border border-hairline bg-panel px-3.5 py-2.5"
                        >
                          <div className="min-w-0 flex-1">
                            <span className="block truncate font-mono-tech text-xs text-ink">
                              {asset.name}
                            </span>
                            <span className="mt-0.5 flex items-center gap-2 text-[11px] text-muted">
                              <span>
                                {categoryLabel(
                                  asset.category,
                                  t.archivePage.checksumTag
                                )}
                              </span>
                              <span>·</span>
                              <span className="tabular-nums">
                                {asset.sizeLabel}
                              </span>
                            </span>
                          </div>
                          <a
                            href={asset.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-[6px] border border-hairline bg-elevated px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-[#272B35] sm:min-h-[34px]"
                          >
                            <DownloadIcon className="h-3.5 w-3.5" />
                            <span>{t.archivePage.downloadAsset}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              );
            })
          )}
        </div>

        {/* Live Metadata / Refresh Strip */}
        <div
          role="status"
          aria-live="polite"
          className="mt-8 flex flex-col justify-between gap-4 rounded-[8px] border border-hairline bg-panel p-5 lg:flex-row lg:items-center"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${
                refreshState === "error"
                  ? "bg-[#A1A6B3]"
                  : archive.source === "live"
                    ? "bg-[#FF3B30]"
                    : "bg-[#A1A6B3]"
              }`}
            />
            <span className="text-sm font-medium text-ink">
              {refreshState === "loading"
                ? t.archivePage.statusLoading
                : refreshState === "error"
                  ? t.archivePage.statusError
                  : archive.source === "live"
                    ? t.archivePage.statusLive
                    : t.archivePage.statusFallback}
            </span>
            {formattedDate && (
              <span className="font-mono-tech text-xs text-muted">
                {t.downloadsPage.updatedAt(formattedDate)}
              </span>
            )}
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
                  ? t.archivePage.refreshingBtn
                  : t.archivePage.refreshBtn}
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
