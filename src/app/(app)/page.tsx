"use client";

import { ShareDialog } from "@/components/dialogs/share-dialog";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { useSettingsStore, type DownloadFormat } from "@/stores";
import { getSampleJsonString } from "@/lib/utils";
import JSON5 from "json5";
import { Braces, Code, Download, Zap } from "lucide-react";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { EditorPane } from "./(components)/editor-pane";
import { OutputPane } from "./(components)/output-pane";
import { SharedJsonLoader } from "./(components)/shared-json-loader";

export default function HomePage() {
  const { resolvedTheme } = useTheme();
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isFormatting, setIsFormatting] = useState(false);
  const [isAutoFormatting, setIsAutoFormatting] = useState(false);
  const [activeMode, setActiveMode] = useState<"pretty" | "minify">("pretty");
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const { indent, downloadFormat, downloadFilename } = useSettingsStore();

  // Auto-format output when input changes based on active mode
  useEffect(() => {
    if (input.trim().length === 0 || isFormatting) {
      setOutput("");
      setError(null);
      setIsAutoFormatting(false);
      return;
    }

    // Show loading state immediately when input changes
    setIsAutoFormatting(true);

    const timeoutId = setTimeout(() => {
      try {
        const parsed = JSON.parse(input);
        if (activeMode === "pretty") {
          const formatted = JSON.stringify(parsed, null, indent);
          setOutput(formatted);
          setError(null);
        } else if (activeMode === "minify") {
          const minified = JSON.stringify(parsed);
          setOutput(minified);
          setError(null);
        }
      } catch (e) {
        const message = e instanceof Error ? e.message : String(e);
        setError("Invalid JSON: " + message);
        setOutput("");
      } finally {
        setIsAutoFormatting(false);
      }
    }, 500); // Debounce for 500ms

    return () => {
      clearTimeout(timeoutId);
      setIsAutoFormatting(false);
    };
  }, [input, activeMode, indent, isFormatting]);

  function pasteExample() {
    setInput(getSampleJsonString(2));
    setOutput("");
    setError(null);
  }

  const formatJson = useCallback(async () => {
    try {
      setIsFormatting(true);
      setError(null);
      const parsed = JSON.parse(input);
      const pretty = JSON.stringify(parsed, null, indent);
      setOutput(pretty);
      toast.success("Formatted JSON");
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      setError("Invalid JSON: " + message);
      setOutput("");
      toast.error("Invalid JSON");
    } finally {
      setIsFormatting(false);
    }
  }, [input, indent]);

  const copyOutput = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(output);
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  }, [output]);

  const downloadOutput = useCallback(
    async (format?: DownloadFormat, filename?: string) => {
      try {
        // Add a small delay to show loading state
        await new Promise((resolve) => setTimeout(resolve, 300));

        const selectedFormat = format || downloadFormat;
        const selectedFilename = filename || downloadFilename;

        let content = output;
        let mimeType = "application/json;charset=utf-8";
        let fileExtension = ".json";

        // Format the content based on the selected format
        try {
          const parsed = JSON.parse(input);

          switch (selectedFormat) {
            case "pretty":
              content = JSON.stringify(parsed, null, indent);
              break;
            case "minified":
              content = JSON.stringify(parsed);
              break;
            case "json":
              content = JSON.stringify(parsed, null, indent);
              break;
            case "json5":
              content = JSON5.stringify(parsed, null, indent);
              mimeType = "application/json5;charset=utf-8";
              fileExtension = ".json5";
              break;
            default:
              content = JSON.stringify(parsed, null, indent);
          }
        } catch {
          // If parsing fails, use the current output as-is
          content = output;
        }

        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${selectedFilename}${fileExtension}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        toast.success("Download started");
      } catch {
        toast.error("Download failed");
      }
    },
    [output, input, downloadFormat, downloadFilename, indent]
  );

  const handleShare = useCallback(() => {
    if (!input.trim()) {
      toast.error("No JSON data to share");
      return;
    }
    setIsShareDialogOpen(true);
  }, [input]);

  const handleLoadSharedJson = useCallback((jsonData: string) => {
    setInput(jsonData);
    setOutput("");
    setError(null);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const isMod = e.ctrlKey || e.metaKey;
      if (isMod && e.key.toLowerCase() === "enter") {
        e.preventDefault();
        void formatJson();
      } else if (isMod && e.key.toLowerCase() === "m") {
        e.preventDefault();
        try {
          const parsed = JSON.parse(input);
          setInput(JSON.stringify(parsed));
          toast.success("Minified JSON");
        } catch {
          toast.error("Invalid JSON");
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [input, formatJson]);

  return (
    <div className="mx-auto w-full max-w-none px-3 sm:px-6 lg:px-8 xl:px-12 py-6 sm:py-10">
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

        {/* Key features */}
        <div className="flex flex-wrap justify-center gap-4 sm:gap-6 text-xs sm:text-sm text-muted-foreground">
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
            <span>Download & share</span>
          </div>
        </div>
      </div>

      {/* Load shared JSON if URL contains share ID */}
      <SharedJsonLoader onLoadJson={handleLoadSharedJson} />

      {/* Desktop: Horizontal layout with resizable panels */}
      <div className="hidden lg:block">
        <ResizablePanelGroup direction="horizontal" className="gap-4">
          <ResizablePanel defaultSize={50} minSize={30}>
            <EditorPane
              input={input}
              onInputChange={setInput}
              onPasteExample={pasteExample}
              isFormatting={isFormatting}
              isAutoFormatting={isAutoFormatting}
              activeMode={activeMode}
              onModeChange={setActiveMode}
            />
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={50} minSize={30}>
            <OutputPane
              output={output}
              error={error}
              onCopy={copyOutput}
              onDownload={downloadOutput}
              onShare={handleShare}
              isDark={resolvedTheme === "dark"}
              isFormatting={isFormatting || isAutoFormatting}
              isAutoFormatting={isAutoFormatting}
            />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

      {/* Mobile & Tablet: Vertical stacked layout */}
      <div className="flex flex-col gap-4 lg:hidden">
        <div className="">
          <EditorPane
            input={input}
            onInputChange={setInput}
            onPasteExample={pasteExample}
            isFormatting={isFormatting}
            isAutoFormatting={isAutoFormatting}
            activeMode={activeMode}
            onModeChange={setActiveMode}
          />
        </div>
        <div className="">
          <OutputPane
            output={output}
            error={error}
            onCopy={copyOutput}
            onDownload={downloadOutput}
            onShare={handleShare}
            isDark={resolvedTheme === "dark"}
            isFormatting={isFormatting || isAutoFormatting}
            isAutoFormatting={isAutoFormatting}
          />
        </div>
      </div>

      {/* Share Dialog */}
      <ShareDialog
        isOpen={isShareDialogOpen}
        onClose={() => setIsShareDialogOpen(false)}
        jsonData={input}
      />
    </div>
  );
}
