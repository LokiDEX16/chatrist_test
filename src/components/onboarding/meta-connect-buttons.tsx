"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ??
  "https://djnvymwkzuznqhivjlfg.supabase.co";
const appBaseUrl =
  process.env.NEXT_PUBLIC_APP_BASE_URL ?? process.env.APP_BASE_URL;

type Platform = "instagram" | "facebook";

const oauthButtons: Array<{ label: string; platform: Platform }> = [
  { label: "Connect Instagram", platform: "instagram" },
  { label: "Connect Facebook Page", platform: "facebook" },
];

export function MetaConnectButtons() {
  const [loadingPlatform, setLoadingPlatform] = useState<Platform | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleConnect(platform: Platform) {
    if (!supabaseUrl) {
      setError("Supabase URL missing. Check NEXT_PUBLIC_SUPABASE_URL.");
      return;
    }
    setError(null);
    setLoadingPlatform(platform);

    try {
      const response = await fetch(
        `${supabaseUrl}/functions/v1/start-meta-oauth`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            platform,
            redirectTo: `${
              appBaseUrl ?? window.location.origin
            }/auth/callback`,
          }),
        },
      );

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const payload = await response.json();
      if (payload?.redirectUrl) {
        window.location.href = payload.redirectUrl as string;
        return;
      }

      throw new Error("Missing redirectUrl in function response");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to start Meta OAuth flow.",
      );
      setLoadingPlatform(null);
    }
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {oauthButtons.map((action) => (
        <div
          key={action.platform}
          className="rounded-3xl border border-white/10 bg-white/5 p-6"
        >
          <h3 className="text-lg font-semibold text-white">{action.label}</h3>
          <p className="mt-2 text-sm text-white/70">
            Starts the{" "}
            <code className="rounded bg-white/10 px-1 py-0.5">
              /functions/v1/start-meta-oauth
            </code>{" "}
            Supabase Edge Function to mint the Meta authorization URL from the
            front end.
          </p>
          <Button
            className="mt-6 w-full"
            disabled={loadingPlatform === action.platform}
            onClick={() => handleConnect(action.platform)}
          >
            {loadingPlatform === action.platform
              ? "Generating link…"
              : action.label}
          </Button>
        </div>
      ))}

      {error ? (
        <p className="mt-4 text-sm font-medium text-rose-300 md:col-span-2">
          {error}
        </p>
      ) : null}
    </div>
  );
}
