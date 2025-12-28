"use client";

import { ShareDialog } from "@/components/dialogs/share-dialog";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { useSettingsStore, type DownloadFormat } from "@/stores";
import { jsonToCsv, jsonToTypeScript, jsonToYaml } from "@/lib/converters";
import { getSampleJsonString, sortKeysRecursively } from "@/lib/utils";
import { useTour } from "@/hooks/use-tour";
import JSON5 from "json5";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { EditorPane } from "./editor-pane";
import { OutputPane } from "./output-pane";
import { SharedJsonLoader } from "./shared-json-loader";

export function JsonFormatter() {
  const { resolvedTheme } = useTheme();
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isFormatting, setIsFormatting] = useState(false);
  const [isAutoFormatting, setIsAutoFormatting] = useState(false);
  const [activeMode, setActiveMode] = useState<"pretty" | "minify">("pretty");
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const { indent, sortKeys, downloadFormat, downloadFilename } =
    useSettingsStore();
  const { startTourIfFirstTime } = useTour();

  useEffect(() => {
    startTourIfFirstTime();
  }, [startTourIfFirstTime]);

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
        let parsed = JSON.parse(input);
        if (sortKeys) {
          parsed = sortKeysRecursively(parsed);
        }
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
  }, [input, activeMode, indent, sortKeys, isFormatting]);

  function pasteExample() {
    setInput(getSampleJsonString(2));
    setOutput("");
    setError(null);
  }

  const formatJson = useCallback(async () => {
    try {
      setIsFormatting(true);
      setError(null);
      let parsed = JSON.parse(input);
      if (sortKeys) {
        parsed = sortKeysRecursively(parsed);
      }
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
  }, [input, indent, sortKeys]);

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
            case "yaml":
              content = jsonToYaml(parsed, indent);
              mimeType = "text/yaml;charset=utf-8";
              fileExtension = ".yaml";
              break;
            case "csv": {
              const csvResult = jsonToCsv(parsed);
              if (csvResult.error) {
                toast.error(csvResult.error);
                return;
              }
              content = csvResult.content;
              mimeType = "text/csv;charset=utf-8";
              fileExtension = ".csv";
              break;
            }
            case "typescript":
              content = jsonToTypeScript(parsed, "Root");
              mimeType = "text/typescript;charset=utf-8";
              fileExtension = ".ts";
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
    <>
      <SharedJsonLoader onLoadJson={handleLoadSharedJson} />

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

      <ShareDialog
        isOpen={isShareDialogOpen}
        onClose={() => setIsShareDialogOpen(false)}
        jsonData={input}
      />
    </>
  );
}
