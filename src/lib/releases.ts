export interface DownloadAsset {
  name: string;
  sizeBytes: number;
  sizeLabel: string;
  url: string;
}

export interface LinuxPackage {
  id: "deb" | "rpm" | "appimage" | "arch";
  distroLabel: string;
  formatTag: string;
  command: string;
  asset: DownloadAsset;
  pkgbuildUrl?: string;
}

export interface ReleaseNoteEntry {
  id: string;
  platform: "desktop" | "android";
  version: string;
  publishedAt: string;
  summary: string;
  highlights: string[];
  url: string;
}

export interface ReleaseBundle {
  source: "live" | "fallback";
  fetchedAt: string;
  windows: {
    version: string;
    publishedAt: string;
    releaseUrl: string;
    msi: DownloadAsset;
  };
  macos: {
    version: string;
    publishedAt: string;
    releaseUrl: string;
    arm64: DownloadAsset;
    x64: DownloadAsset;
  };
  linux: {
    version: string;
    publishedAt: string;
    releaseUrl: string;
    packages: LinuxPackage[];
    checksumAsset: DownloadAsset | null;
  };
  android: {
    version: string;
    publishedAt: string;
    releaseUrl: string;
    apk: DownloadAsset;
    checksumAsset: DownloadAsset | null;
  };
  changelog: ReleaseNoteEntry[];
}

export type ArchivePlatform = "windows" | "linux" | "macos" | "android";
export type ArchiveAssetCategory = ArchivePlatform | "checksum";

export interface ArchiveAsset {
  name: string;
  sizeBytes: number;
  sizeLabel: string;
  url: string;
  category: ArchiveAssetCategory;
}

export interface ArchiveRelease {
  id: string;
  repo: "desktop" | "android";
  tagName: string;
  title: string;
  publishedAt: string;
  prerelease: boolean;
  htmlUrl: string;
  platforms: ArchivePlatform[];
  isLatestForPlatform: ArchivePlatform[];
  assets: ArchiveAsset[];
  notes: string[];
}

export interface ArchiveBundle {
  source: "live" | "fallback";
  fetchedAt: string;
  releases: ArchiveRelease[];
}

export const DESKTOP_REPO = "hasbenyek/record-labs-windows";
export const ANDROID_REPO = "hasbenyek/record-labs";
export const LISTEN_SERVER_REPO = "hasbenyek/record-labs-listen-server";

export const DESKTOP_RELEASES_URL = `https://github.com/${DESKTOP_REPO}/releases`;
export const ANDROID_RELEASES_URL = `https://github.com/${ANDROID_REPO}/releases`;

function formatSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "File";
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  const kb = bytes / 1024;
  return `${Math.max(1, Math.round(kb))} KB`;
}

function stripEmDashes(input: string): string {
  return input.replace(/\u2014/g, ", ").replace(/\u2013/g, "-");
}

function cleanReleaseBody(body: string | null | undefined, maxItems = 6): string[] {
  if (!body) return [];
  return body
    .split(/\r?\n/)
    .map((line) => stripEmDashes(line.trim()))
    .filter((line) => line.startsWith("- ") || line.startsWith("* "))
    .map((line) => line.replace(/^[-*]\s+/, "").replace(/\*\*/g, "").trim())
    .filter((line) => line.length > 0 && !/youtube music/i.test(line))
    .slice(0, maxItems);
}

function getGitHubHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "record-labs-web",
  };
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function buildFetchOptions(bypassCache?: boolean): RequestInit & { next?: { revalidate: number } } {
  const headers = getGitHubHeaders();
  if (bypassCache) {
    return { cache: "no-store", headers };
  }
  return { headers, next: { revalidate: 60 } };
}

interface GitHubAsset {
  name: string;
  size: number;
  browser_download_url: string;
}

interface GitHubRelease {
  id?: number;
  tag_name: string;
  name?: string;
  body?: string;
  draft?: boolean;
  prerelease?: boolean;
  published_at?: string;
  html_url: string;
  assets?: GitHubAsset[];
}

function toDownloadAsset(asset: GitHubAsset): DownloadAsset {
  return {
    name: asset.name,
    sizeBytes: asset.size,
    sizeLabel: formatSize(asset.size),
    url: asset.browser_download_url,
  };
}

function isWindowsInstaller(name: string): boolean {
  const low = name.toLowerCase();
  return low.endsWith(".msi") || low.endsWith(".exe") || (low.includes("windows") && low.endsWith(".zip"));
}

function isLinuxInstaller(name: string): boolean {
  const low = name.toLowerCase();
  return (
    low.endsWith(".deb") ||
    low.endsWith(".rpm") ||
    low.endsWith(".appimage") ||
    low.endsWith("-linux-x86_64.tar.xz") ||
    low.endsWith("-linux-arm64.tar.xz")
  );
}

function classifyAsset(name: string, repo: "desktop" | "android"): ArchiveAssetCategory {
  const low = name.toLowerCase();
  if (low.includes("sha256") || low.startsWith("sha256sums")) return "checksum";
  if (low.endsWith(".apk")) return "android";
  if (low.endsWith(".dmg")) return "macos";
  if (
    low.endsWith(".deb") ||
    low.endsWith(".rpm") ||
    low.endsWith(".appimage") ||
    low.endsWith(".appimage.zsync") ||
    low.endsWith(".tar.xz") ||
    low === "pkgbuild"
  ) {
    return "linux";
  }
  if (isWindowsInstaller(name)) return "windows";
  return repo === "android" ? "android" : "windows";
}

export function getFallbackReleases(): ReleaseBundle {
  const desktopBase = `https://github.com/${DESKTOP_REPO}/releases/download/v3.1.0`;
  const androidBase = `https://github.com/${ANDROID_REPO}/releases/download/v3.1.0`;

  return {
    source: "fallback",
    fetchedAt: "2026-12-31T18:12:54.000Z",
    windows: {
      version: "v3.1.0",
      publishedAt: "2026-12-31T18:12:54Z",
      releaseUrl: `https://github.com/${DESKTOP_REPO}/releases/tag/v3.1.0`,
      msi: {
        name: "RecordLabs-3.1.0-windows-x64.msi",
        sizeBytes: 20516864,
        sizeLabel: "19.6 MB",
        url: `${desktopBase}/RecordLabs-3.1.0-windows-x64.msi`,
      },
    },
    macos: {
      version: "v3.1.0",
      publishedAt: "2026-12-31T18:12:54Z",
      releaseUrl: `https://github.com/${DESKTOP_REPO}/releases/tag/v3.1.0`,
      arm64: {
        name: "RecordLabs-3.1.0-macos-arm64.dmg",
        sizeBytes: 44272927,
        sizeLabel: "42.2 MB",
        url: `${desktopBase}/RecordLabs-3.1.0-macos-arm64.dmg`,
      },
      x64: {
        name: "RecordLabs-3.1.0-macos-x64.dmg",
        sizeBytes: 52131111,
        sizeLabel: "49.7 MB",
        url: `${desktopBase}/RecordLabs-3.1.0-macos-x64.dmg`,
      },
    },
    linux: {
      version: "v3.1.0",
      publishedAt: "2026-12-31T18:12:54Z",
      releaseUrl: `https://github.com/${DESKTOP_REPO}/releases/tag/v3.1.0`,
      packages: [
        {
          id: "deb",
          distroLabel: "Ubuntu, Debian, Mint, Pop!_OS",
          formatTag: ".deb",
          command: "sudo apt install ./record-labs_3.1.0_amd64.deb",
          asset: {
            name: "record-labs_3.1.0_amd64.deb",
            sizeBytes: 18599100,
            sizeLabel: "17.7 MB",
            url: `${desktopBase}/record-labs_3.1.0_amd64.deb`,
          },
        },
        {
          id: "rpm",
          distroLabel: "Fedora and openSUSE",
          formatTag: ".rpm",
          command: "sudo dnf install ./record-labs-3.1.0-1.x86_64.rpm",
          asset: {
            name: "record-labs-3.1.0-1.x86_64.rpm",
            sizeBytes: 18456237,
            sizeLabel: "17.6 MB",
            url: `${desktopBase}/record-labs-3.1.0-1.x86_64.rpm`,
          },
        },
        {
          id: "appimage",
          distroLabel: "Any distribution (AppImage)",
          formatTag: ".AppImage",
          command: "chmod +x RecordLabs-3.1.0-x86_64.AppImage",
          asset: {
            name: "RecordLabs-3.1.0-x86_64.AppImage",
            sizeBytes: 25004536,
            sizeLabel: "23.8 MB",
            url: `${desktopBase}/RecordLabs-3.1.0-x86_64.AppImage`,
          },
        },
        {
          id: "arch",
          distroLabel: "Arch Linux (AUR record-labs-bin)",
          formatTag: ".tar.xz",
          command: "makepkg -si",
          asset: {
            name: "record-labs-3.1.0-linux-x86_64.tar.xz",
            sizeBytes: 18598828,
            sizeLabel: "17.7 MB",
            url: `${desktopBase}/record-labs-3.1.0-linux-x86_64.tar.xz`,
          },
          pkgbuildUrl: `${desktopBase}/PKGBUILD`,
        },
      ],
      checksumAsset: {
        name: "SHA256SUMS-linux",
        sizeBytes: 479,
        sizeLabel: "SHA-256",
        url: `${desktopBase}/SHA256SUMS-linux`,
      },
    },
    android: {
      version: "v3.1.0",
      publishedAt: "2026-12-31T18:07:58Z",
      releaseUrl: `https://github.com/${ANDROID_REPO}/releases/tag/v3.1.0`,
      apk: {
        name: "Record-Labs-3.1.0.apk",
        sizeBytes: 24727812,
        sizeLabel: "23.6 MB",
        url: `${androidBase}/Record-Labs-3.1.0.apk`,
      },
      checksumAsset: {
        name: "Record-Labs-3.1.0.apk.sha256",
        sizeBytes: 87,
        sizeLabel: "SHA-256",
        url: `${androidBase}/Record-Labs-3.1.0.apk.sha256`,
      },
    },
    changelog: [
      {
        id: "desktop-v3.1.0",
        platform: "desktop",
        version: "v3.1.0",
        publishedAt: "2026-12-31T18:12:54Z",
        summary:
          "Windows, macOS, and Linux release v3.1.0 from GitHub Releases.",
        highlights: [
          "Podcasts browsing and playback across Windows, macOS, and Linux",
          "Record Labs Cloud sign-in option with personalized Home, autoplay radio, and cross-device Connect sync",
          "QR Devices pairing and continuous Google session cookie persistence",
        ],
        url: `https://github.com/${DESKTOP_REPO}/releases/tag/v3.1.0`,
      },
      {
        id: "android-v3.1.0",
        platform: "android",
        version: "v3.1.0",
        publishedAt: "2026-12-31T18:07:58Z",
        summary:
          "Signed Record-Labs-3.1.0.apk with Podcasts, Record Labs Cloud, QR Devices, and Google cookie persistence fixes.",
        highlights: [
          "Podcasts tab and episode browsing with dedicated playback support",
          "Record Labs Cloud sign-in option with personalized Home, autoplay radio, and cross-device Connect sync",
          "QR Devices pairing, smooth portrait artwork crossfade, and Google cookie persistence fixes",
        ],
        url: `https://github.com/${ANDROID_REPO}/releases/tag/v3.1.0`,
      },
    ],
  };
}

export async function fetchReleases(options?: {
  bypassCache?: boolean;
}): Promise<ReleaseBundle> {
  const fallback = getFallbackReleases();
  try {
    const fetchOpts = buildFetchOptions(options?.bypassCache);
    const [desktopRes, androidRes] = await Promise.all([
      fetch(
        `https://api.github.com/repos/${DESKTOP_REPO}/releases?per_page=15`,
        fetchOpts
      ),
      fetch(
        `https://api.github.com/repos/${ANDROID_REPO}/releases?per_page=10`,
        fetchOpts
      ),
    ]);

    if (!desktopRes.ok && !androidRes.ok) {
      return fallback;
    }

    const desktopList = desktopRes.ok
      ? ((await desktopRes.json()) as GitHubRelease[]).filter(
          (r) => !r.draft && !r.prerelease
        )
      : [];
    const androidList = androidRes.ok
      ? ((await androidRes.json()) as GitHubRelease[]).filter(
          (r) => !r.draft && !r.prerelease
        )
      : [];

    const windowsRelease = desktopList.find((r) =>
      (r.assets ?? []).some((a) => isWindowsInstaller(a.name))
    );
    const macosRelease = desktopList.find((r) =>
      (r.assets ?? []).some((a) => a.name.toLowerCase().endsWith(".dmg"))
    );
    const linuxRelease = desktopList.find((r) =>
      (r.assets ?? []).some((a) => isLinuxInstaller(a.name))
    );
    const androidRelease = androidList.find((r) =>
      (r.assets ?? []).some((a) => a.name.toLowerCase().endsWith(".apk"))
    );

    const bundle: ReleaseBundle = {
      ...fallback,
      source:
        windowsRelease || macosRelease || linuxRelease || androidRelease
          ? "live"
          : "fallback",
      fetchedAt: new Date().toISOString(),
    };

    if (windowsRelease) {
      const assets = windowsRelease.assets ?? [];
      const winAsset =
        assets.find((a) => a.name.toLowerCase().endsWith(".msi")) ??
        assets.find((a) => a.name.toLowerCase().endsWith(".exe")) ??
        assets.find((a) => isWindowsInstaller(a.name));
      if (winAsset) {
        bundle.windows = {
          version: windowsRelease.tag_name,
          publishedAt:
            windowsRelease.published_at ?? fallback.windows.publishedAt,
          releaseUrl: windowsRelease.html_url,
          msi: toDownloadAsset(winAsset),
        };
      }
    }

    if (macosRelease) {
      const assets = macosRelease.assets ?? [];
      const arm = assets.find((a) =>
        a.name.toLowerCase().endsWith("arm64.dmg")
      );
      const x64 = assets.find(
        (a) =>
          a.name.toLowerCase().endsWith("x64.dmg") ||
          a.name.toLowerCase().endsWith("x86_64.dmg")
      );
      if (arm || x64) {
        bundle.macos = {
          version: macosRelease.tag_name,
          publishedAt: macosRelease.published_at ?? fallback.macos.publishedAt,
          releaseUrl: macosRelease.html_url,
          arm64: arm ? toDownloadAsset(arm) : fallback.macos.arm64,
          x64: x64 ? toDownloadAsset(x64) : fallback.macos.x64,
        };
      }
    }

    if (linuxRelease) {
      const assets = linuxRelease.assets ?? [];
      const deb = assets.find((a) => a.name.endsWith("_amd64.deb"));
      const rpm = assets.find((a) => a.name.endsWith(".x86_64.rpm"));
      const appImage = assets.find((a) => a.name.endsWith(".AppImage"));
      const tarXz = assets.find(
        (a) =>
          a.name.endsWith("-linux-x86_64.tar.xz") ||
          a.name.endsWith("-linux-arm64.tar.xz")
      );
      const pkgbuild = assets.find((a) => a.name === "PKGBUILD");
      const sums = assets.find((a) => a.name.startsWith("SHA256SUMS"));

      const packages: LinuxPackage[] = [];
      if (deb) {
        packages.push({
          id: "deb",
          distroLabel: "Ubuntu, Debian, Mint, Pop!_OS",
          formatTag: ".deb",
          command: `sudo apt install ./${deb.name}`,
          asset: toDownloadAsset(deb),
        });
      }
      if (rpm) {
        packages.push({
          id: "rpm",
          distroLabel: "Fedora and openSUSE",
          formatTag: ".rpm",
          command: `sudo dnf install ./${rpm.name}`,
          asset: toDownloadAsset(rpm),
        });
      }
      if (appImage) {
        packages.push({
          id: "appimage",
          distroLabel: "Any distribution (AppImage)",
          formatTag: ".AppImage",
          command: `chmod +x ${appImage.name}`,
          asset: toDownloadAsset(appImage),
        });
      }
      if (tarXz) {
        packages.push({
          id: "arch",
          distroLabel: "Arch Linux (AUR record-labs-bin)",
          formatTag: ".tar.xz",
          command: "makepkg -si",
          asset: toDownloadAsset(tarXz),
          pkgbuildUrl: pkgbuild?.browser_download_url,
        });
      }

      if (packages.length > 0) {
        bundle.linux = {
          version: linuxRelease.tag_name,
          publishedAt: linuxRelease.published_at ?? fallback.linux.publishedAt,
          releaseUrl: linuxRelease.html_url,
          packages,
          checksumAsset: sums
            ? { ...toDownloadAsset(sums), sizeLabel: "SHA-256" }
            : fallback.linux.checksumAsset,
        };
      }
    }

    if (androidRelease) {
      const assets = androidRelease.assets ?? [];
      const apk = assets.find((a) => a.name.toLowerCase().endsWith(".apk"));
      const sha = assets.find((a) =>
        a.name.toLowerCase().endsWith(".apk.sha256")
      );
      if (apk) {
        bundle.android = {
          version: androidRelease.tag_name,
          publishedAt:
            androidRelease.published_at ?? fallback.android.publishedAt,
          releaseUrl: androidRelease.html_url,
          apk: toDownloadAsset(apk),
          checksumAsset: sha
            ? { ...toDownloadAsset(sha), sizeLabel: "SHA-256" }
            : null,
        };
      }
    }

    const desktopEntrySource = windowsRelease ?? linuxRelease;
    const changelog: ReleaseNoteEntry[] = [];
    if (desktopEntrySource) {
      const highlights = cleanReleaseBody(desktopEntrySource.body, 3);
      changelog.push({
        id: `desktop-${desktopEntrySource.tag_name}`,
        platform: "desktop",
        version: desktopEntrySource.tag_name,
        publishedAt:
          desktopEntrySource.published_at ?? fallback.windows.publishedAt,
        summary:
          desktopEntrySource.tag_name === "v0.1.9"
            ? fallback.changelog[0].summary
            : `Windows, macOS, and Linux release ${desktopEntrySource.tag_name} from GitHub Releases.`,
        highlights:
          highlights.length > 0 ? highlights : fallback.changelog[0].highlights,
        url: desktopEntrySource.html_url,
      });
    } else {
      changelog.push(fallback.changelog[0]);
    }

    if (androidRelease) {
      const highlights = cleanReleaseBody(androidRelease.body, 3);
      changelog.push({
        id: `android-${androidRelease.tag_name}`,
        platform: "android",
        version: androidRelease.tag_name,
        publishedAt:
          androidRelease.published_at ?? fallback.android.publishedAt,
        summary:
          androidRelease.tag_name === "v2.0.5"
            ? fallback.changelog[1].summary
            : `Signed Android APK release ${androidRelease.tag_name} with checksum verification.`,
        highlights:
          highlights.length > 0 ? highlights : fallback.changelog[1].highlights,
        url: androidRelease.html_url,
      });
    } else {
      changelog.push(fallback.changelog[1]);
    }

    bundle.changelog = changelog;
    return bundle;
  } catch {
    return fallback;
  }
}

function getFallbackArchive(): ArchiveBundle {
  const winBase = `https://github.com/${DESKTOP_REPO}/releases/download`;
  const andBase = `https://github.com/${ANDROID_REPO}/releases/download`;
  return {
    source: "fallback",
    fetchedAt: "2026-12-26T00:00:00.000Z",
    releases: [
      {
        id: "desktop-v0.1.9",
        repo: "desktop",
        tagName: "v0.1.9",
        title: "Record Labs 0.1.9",
        publishedAt: "2026-11-15T12:25:00Z",
        prerelease: false,
        htmlUrl: `https://github.com/${DESKTOP_REPO}/releases/tag/v0.1.9`,
        platforms: ["windows", "linux"],
        isLatestForPlatform: ["windows", "linux"],
        assets: [
          {
            name: "RecordLabs-0.1.9.msi",
            sizeBytes: 462841446,
            sizeLabel: "441.4 MB",
            url: `${winBase}/v0.1.9/RecordLabs-0.1.9.msi`,
            category: "windows",
          },
          {
            name: "record-labs_0.1.9_amd64.deb",
            sizeBytes: 268016025,
            sizeLabel: "255.6 MB",
            url: `${winBase}/v0.1.9/record-labs_0.1.9_amd64.deb`,
            category: "linux",
          },
          {
            name: "record-labs-0.1.9-1.x86_64.rpm",
            sizeBytes: 266967449,
            sizeLabel: "254.6 MB",
            url: `${winBase}/v0.1.9/record-labs-0.1.9-1.x86_64.rpm`,
            category: "linux",
          },
          {
            name: "RecordLabs-0.1.9-x86_64.AppImage",
            sizeBytes: 303353036,
            sizeLabel: "289.3 MB",
            url: `${winBase}/v0.1.9/RecordLabs-0.1.9-x86_64.AppImage`,
            category: "linux",
          },
          {
            name: "record-labs-0.1.9-linux-x86_64.tar.xz",
            sizeBytes: 268016025,
            sizeLabel: "255.6 MB",
            url: `${winBase}/v0.1.9/record-labs-0.1.9-linux-x86_64.tar.xz`,
            category: "linux",
          },
          {
            name: "PKGBUILD",
            sizeBytes: 1024,
            sizeLabel: "1 KB",
            url: `${winBase}/v0.1.9/PKGBUILD`,
            category: "linux",
          },
          {
            name: "SHA256SUMS-linux",
            sizeBytes: 512,
            sizeLabel: "1 KB",
            url: `${winBase}/v0.1.9/SHA256SUMS-linux`,
            category: "checksum",
          },
        ],
        notes: [
          "PipeWire startup audio stability on Linux desktops",
          "Display and Classic lyrics font selector in player menu",
        ],
      },
      {
        id: "android-v2.0.5",
        repo: "android",
        tagName: "v2.0.5",
        title: "Record Labs 2.0.5",
        publishedAt: "2026-11-15T12:12:27Z",
        prerelease: false,
        htmlUrl: `https://github.com/${ANDROID_REPO}/releases/tag/v2.0.5`,
        platforms: ["android"],
        isLatestForPlatform: ["android"],
        assets: [
          {
            name: "Record-Labs-2.0.5.apk",
            sizeBytes: 32296140,
            sizeLabel: "30.8 MB",
            url: `${andBase}/v2.0.5/Record-Labs-2.0.5.apk`,
            category: "android",
          },
          {
            name: "Record-Labs-2.0.5.apk.sha256",
            sizeBytes: 90,
            sizeLabel: "1 KB",
            url: `${andBase}/v2.0.5/Record-Labs-2.0.5.apk.sha256`,
            category: "checksum",
          },
        ],
        notes: ["Signed release APK with SHA-256 verification."],
      },
    ],
  };
}

function mapRawToArchiveRelease(
  raw: GitHubRelease,
  repo: "desktop" | "android"
): ArchiveRelease {
  const assets: ArchiveAsset[] = (raw.assets ?? []).map((a) => ({
    name: a.name,
    sizeBytes: a.size,
    sizeLabel: formatSize(a.size),
    url: a.browser_download_url,
    category: classifyAsset(a.name, repo),
  }));

  const platformSet = new Set<ArchivePlatform>();
  for (const asset of assets) {
    if (asset.category !== "checksum") {
      platformSet.add(asset.category);
    }
  }
  if (platformSet.size === 0) {
    platformSet.add(repo === "android" ? "android" : "windows");
  }

  return {
    id: `${repo}-${raw.tag_name}`,
    repo,
    tagName: raw.tag_name,
    title: stripEmDashes(raw.name?.trim() || `Record Labs ${raw.tag_name}`),
    publishedAt: raw.published_at ?? "",
    prerelease: Boolean(raw.prerelease),
    htmlUrl: raw.html_url,
    platforms: Array.from(platformSet),
    isLatestForPlatform: [],
    assets,
    notes: cleanReleaseBody(raw.body, 8),
  };
}

export async function fetchReleaseArchive(options?: {
  bypassCache?: boolean;
}): Promise<ArchiveBundle> {
  const fallback = getFallbackArchive();
  try {
    const fetchOpts = buildFetchOptions(options?.bypassCache);
    const [desktopRes, androidRes] = await Promise.all([
      fetch(
        `https://api.github.com/repos/${DESKTOP_REPO}/releases?per_page=100`,
        fetchOpts
      ),
      fetch(
        `https://api.github.com/repos/${ANDROID_REPO}/releases?per_page=100`,
        fetchOpts
      ),
    ]);

    if (!desktopRes.ok && !androidRes.ok) {
      return fallback;
    }

    const desktopList = desktopRes.ok
      ? ((await desktopRes.json()) as GitHubRelease[]).filter((r) => !r.draft)
      : [];
    const androidList = androidRes.ok
      ? ((await androidRes.json()) as GitHubRelease[]).filter((r) => !r.draft)
      : [];

    const combined: ArchiveRelease[] = [
      ...desktopList.map((r) => mapRawToArchiveRelease(r, "desktop")),
      ...androidList.map((r) => mapRawToArchiveRelease(r, "android")),
    ];

    if (combined.length === 0) {
      return fallback;
    }

    combined.sort((a, b) => {
      const tA = a.publishedAt ? Date.parse(a.publishedAt) : 0;
      const tB = b.publishedAt ? Date.parse(b.publishedAt) : 0;
      return tB - tA;
    });

    // Mark newest non-prerelease release for each platform
    const seenLatest = new Set<ArchivePlatform>();
    for (const rel of combined) {
      if (rel.prerelease) continue;
      for (const plat of rel.platforms) {
        if (!seenLatest.has(plat)) {
          seenLatest.add(plat);
          rel.isLatestForPlatform.push(plat);
        }
      }
    }

    return {
      source: "live",
      fetchedAt: new Date().toISOString(),
      releases: combined,
    };
  } catch {
    return fallback;
  }
}
