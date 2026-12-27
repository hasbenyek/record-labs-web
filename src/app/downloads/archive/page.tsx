import type { Metadata } from "next";
import { ArchiveClient } from "@/components/ArchiveClient";
import { fetchReleaseArchive } from "@/lib/releases";

export const metadata: Metadata = {
  title: "Older Versions",
  description:
    "Browse and download every previous Record Labs release across Windows, Linux, Android, and macOS directly from GitHub Releases.",
};

export const revalidate = 60;

export default async function ArchivePage() {
  const archive = await fetchReleaseArchive();
  return <ArchiveClient initialArchive={archive} />;
}
