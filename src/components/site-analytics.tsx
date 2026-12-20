"use client";

import { Analytics } from "@vercel/analytics/react";
import Script from "next/script";
import { useSyncExternalStore } from "react";
import { siteConfig } from "@/lib/config";

const subscribe = () => () => {};
const server = () => false;
const eligible = () =>
  window.location.origin === siteConfig.url &&
  !new URLSearchParams(window.location.search).has("id");

export function SiteAnalytics({ token }: { token?: string }) {
  // Decide once for the document, before either script starts tracking navigation.
  const enabled = useSyncExternalStore(subscribe, eligible, server);
  if (!enabled) return null;

  return (
    <>
      <Analytics />
      {token && (
        <Script
          src="https://static.cloudflareinsights.com/beacon.min.js"
          strategy="afterInteractive"
          data-cf-beacon={JSON.stringify({ token, spa: true })}
        />
      )}
    </>
  );
}
