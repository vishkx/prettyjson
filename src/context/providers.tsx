"use client";

import ErrorFallback from "@/components/custom/error-boundary";
import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Analytics } from "@vercel/analytics/react";
import { ThemeProvider as NextThemeProvider } from "next-themes";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import ThemeDataProvider from "./theme-data-provider";

export const Providers = ({ children }: { children: React.ReactNode }) => {
  const [queryClient] = useState(() => new QueryClient());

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
            <QueryClientProvider client={queryClient}>
              {children}
              <Analytics />
              <Toaster richColors />
            </QueryClientProvider>
          </ThemeDataProvider>
        </NextThemeProvider>
      </NuqsAdapter>
    </ErrorBoundary>
  );
};
