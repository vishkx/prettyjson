"use client";

import ErrorFallback from "@/components/custom/error-boundary";
import { Toaster } from "@/components/ui/sonner";

import { Analytics } from "@vercel/analytics/react";
import { ThemeProvider as NextThemeProvider } from "next-themes";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { useEffect } from "react";
import { ErrorBoundary } from "react-error-boundary";
import ThemeDataProvider from "./theme-data-provider";

export const Providers = ({ children }: { children: React.ReactNode }) => {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/offline.js").catch(() => {
        console.warn("Offline mode unavailable");
      });
    }
  }, []);

  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <NuqsAdapter>
        <NextThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <ThemeDataProvider>
            {children}
            {process.env.NEXT_PUBLIC_VERCEL_ENV === "production" && (
              <Analytics />
            )}
            <Toaster richColors />
          </ThemeDataProvider>
        </NextThemeProvider>
      </NuqsAdapter>
    </ErrorBoundary>
  );
};
