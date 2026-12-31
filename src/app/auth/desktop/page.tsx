import { googleOAuthEnabled } from "@/lib/auth";
import { DesktopAuthClient } from "./DesktopAuthClient";

export const dynamic = "force-dynamic";

export default async function DesktopAuthPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await props.searchParams;
  const pick = (k: string) => {
    const v = sp[k];
    return typeof v === "string" ? v : Array.isArray(v) ? (v[0] ?? "") : "";
  };

  return (
    <DesktopAuthClient
      redirectUri={pick("redirect_uri")}
      state={pick("state")}
      codeChallenge={pick("code_challenge")}
      provider={pick("provider") || undefined}
      handoff={pick("handoff") === "1"}
      googleEnabled={googleOAuthEnabled}
    />
  );
}
