import { HomeClient } from "@/components/HomeClient";
import { fetchReleases } from "@/lib/releases";

export const revalidate = 60;

export default async function HomePage() {
  const releases = await fetchReleases();
  return <HomeClient releases={releases} />;
}
