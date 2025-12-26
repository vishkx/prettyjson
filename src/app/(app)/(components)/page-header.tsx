"use client";

import { Button } from "@/components/ui/button";
import { useTour } from "@/hooks/use-tour";
import { Braces, CircleHelp, Code, Download, Zap } from "lucide-react";

export function PageHeader() {
  const { startTour } = useTour();

  return (
    <div className="text-center mb-6 sm:mb-8">
      <div className="flex items-center justify-center gap-2 sm:gap-3 mb-3 sm:mb-4">
        <Braces className="size-6 sm:size-8 text-primary" />
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
          Make JSON Readable
        </h1>
      </div>
      <p className="mx-auto max-w-2xl lg:max-w-3xl xl:max-w-4xl text-sm sm:text-base text-muted-foreground px-4 sm:px-0 mb-4">
        Format, validate, and beautify your JSON with real-time syntax
        highlighting and professional features.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs sm:text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <Zap className="size-3" />
          <span>Auto-format</span>
        </div>
        <div className="flex items-center gap-2">
          <Code className="size-3" />
          <span>Syntax highlight</span>
        </div>
        <div className="flex items-center gap-2">
          <Download className="size-3" />
          <span>Download &amp; share</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="h-auto p-0 hover:bg-transparent hover:text-primary"
          onClick={startTour}
        >
          <div className="flex items-center gap-2">
            <CircleHelp className="size-3" />
            <span>Tour</span>
          </div>
        </Button>
      </div>
    </div>
  );
}
