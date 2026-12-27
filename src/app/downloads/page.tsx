import type { Metadata } from "next";
import { DownloadsClient } from "@/components/DownloadsClient";
import { fetchReleases } from "@/lib/releases";

export const metadata: Metadata = {
  title: "Downloads",
  description:
    "Download Record Labs for Windows (.msi), macOS (.dmg), Linux (.deb, .rpm, AppImage, Arch), and Android (.apk). iOS coming soon.",
};

export const revalidate = 60;

type OsFilter = "all" | "windows" | "macos" | "linux" | "android" | "ios";

function parseOsParam(value?: string | string[]): OsFilter {
  const raw = Array.isArray(value) ? value[0] : value;
  if (
    raw === "windows" ||
    raw === "macos" ||
    raw === "linux" ||
    raw === "android" ||
    raw === "ios"
  ) {
    return raw;
  }
  return "all";
}

export default async function DownloadsPage({
  searchParams,
}: {
  searchParams: Promise<{ os?: string | string[] }>;
}) {
  const [releases, resolvedParams] = await Promise.all([
    fetchReleases(),
    searchParams,
  ]);
  return (
    <DownloadsClient
      initialReleases={releases}
      initialFilter={parseOsParam(resolvedParams.os)}
    />
  );
}
