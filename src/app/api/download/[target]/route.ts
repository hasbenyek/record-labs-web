import { NextRequest, NextResponse } from "next/server";
import {
  ANDROID_RELEASES_URL,
  DESKTOP_RELEASES_URL,
  fetchReleases,
} from "@/lib/releases";

export const dynamic = "force-dynamic";

type DownloadTarget =
  | "windows"
  | "macos-arm64"
  | "macos-x64"
  | "android"
  | "android-sha256"
  | "linux-deb"
  | "linux-rpm"
  | "linux-appimage"
  | "linux-arch"
  | "linux-sha256";

function resolveTargetUrl(
  target: DownloadTarget,
  releases: Awaited<ReturnType<typeof fetchReleases>>
): string {
  switch (target) {
    case "windows":
      return releases.windows.msi.url || `${DESKTOP_RELEASES_URL}/latest`;
    case "macos-arm64":
      return releases.macos.arm64.url || `${DESKTOP_RELEASES_URL}/latest`;
    case "macos-x64":
      return releases.macos.x64.url || `${DESKTOP_RELEASES_URL}/latest`;
    case "android":
      return releases.android.apk.url || `${ANDROID_RELEASES_URL}/latest`;
    case "android-sha256":
      return (
        releases.android.checksumAsset?.url || `${ANDROID_RELEASES_URL}/latest`
      );
    case "linux-deb":
      return (
        releases.linux.packages.find((p) => p.id === "deb")?.asset.url ||
        `${DESKTOP_RELEASES_URL}/latest`
      );
    case "linux-rpm":
      return (
        releases.linux.packages.find((p) => p.id === "rpm")?.asset.url ||
        `${DESKTOP_RELEASES_URL}/latest`
      );
    case "linux-appimage":
      return (
        releases.linux.packages.find((p) => p.id === "appimage")?.asset.url ||
        `${DESKTOP_RELEASES_URL}/latest`
      );
    case "linux-arch":
      return (
        releases.linux.packages.find((p) => p.id === "arch")?.asset.url ||
        `${DESKTOP_RELEASES_URL}/latest`
      );
    case "linux-sha256":
      return (
        releases.linux.checksumAsset?.url || `${DESKTOP_RELEASES_URL}/latest`
      );
  }
}

const VALID_TARGETS = new Set<DownloadTarget>([
  "windows",
  "macos-arm64",
  "macos-x64",
  "android",
  "android-sha256",
  "linux-deb",
  "linux-rpm",
  "linux-appimage",
  "linux-arch",
  "linux-sha256",
]);

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ target: string }> }
) {
  const { target } = await context.params;
  if (!VALID_TARGETS.has(target as DownloadTarget)) {
    return NextResponse.json(
      { error: "Unknown download target" },
      { status: 404 }
    );
  }

  const releases = await fetchReleases();
  const url = resolveTargetUrl(target as DownloadTarget, releases);

  return NextResponse.redirect(url, {
    status: 302,
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
