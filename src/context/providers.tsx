"use client";

import ErrorFallback from "@/components/custom/error-boundary";
import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Analytics } from "@vercel/analytics/react";
import { ThemeProvider as NextThemeProvider } from "next-themes";
import { useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { SettingsProvider } from "./settings-context";
import ThemeDataProvider from "./theme-data-provider";

export const Providers = ({ children }: { children: React.ReactNode }) => {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <NextThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        <ThemeDataProvider>
          <QueryClientProvider client={queryClient}>
            <SettingsProvider>{children}</SettingsProvider>
            <Analytics />
            <Toaster richColors />
          </QueryClientProvider>
        </ThemeDataProvider>
      </NextThemeProvider>
    </ErrorBoundary>
  );
};
