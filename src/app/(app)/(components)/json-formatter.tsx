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
import { Suspense } from "react";
import { nativeJson,readJson,writeJson } from "@/lib/exact-json";
import { useTheme } from "next-themes";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { toast } from "sonner";
import { formatInput } from "@/lib/format-input";
import { privateInput } from "@/lib/tool-list";
import { EditorTools } from "./editor-tools";
import { EditorPane } from "./editor-pane";
import { OutputPane } from "./output-pane";
import { SharedJsonLoader } from "./shared-json-loader";

const desktopQuery = "(min-width: 64rem)";

function subscribeLayout(update: () => void) {
  const media = window.matchMedia(desktopQuery);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

export function JsonFormatter() {
  const desktop = useSyncExternalStore(
    subscribeLayout,
    () => window.matchMedia(desktopQuery).matches,
    () => true,
  );
  const { resolvedTheme } = useTheme();
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isFormatting, setIsFormatting] = useState(false);
  const [activeMode, setActiveMode] = useState<"pretty" | "minify">("pretty");
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const { indent, sortKeys, downloadFormat, downloadFilename } =
    useSettingsStore();
  const request = useMemo(
    () => ({ input, indent: activeMode === "pretty" ? indent : 0, sortKeys }),
    [input, activeMode, indent, sortKeys],
  );
  const [lastRequest, setLastRequest] = useState(request);
  const isAutoFormatting = !!input.trim() && request !== lastRequest;

  useEffect(() => {
    let worker: Worker | undefined;
    let cancelled=false;
    const finish = async (result: { output?: string; error?: string }) => {
      if(result.error && request.input.length<100000){
        try{
          const {diagnose}=await import("@/lib/diagnose-input");
          result.error=diagnose(request.input);
        }catch{ /* Keep the original parse error. */ }
      }
      if(cancelled)return;
      setOutput(result.output ?? "");
      setError(result.error ?? null);
      setLastRequest(request);
      worker?.terminate();
    };
    const timer = setTimeout(
      () => {
        if (!request.input.trim()) return finish({});
        if (request.input.length < 100000) return finish(formatInput(request));
        try {
          worker = new Worker(new URL("./format.worker.ts", import.meta.url));
          worker.onmessage = (event) => finish(event.data);
          worker.onerror = () => finish(formatInput(request));
          worker.postMessage(request);
        } catch {
          finish(formatInput(request));
        }
      },
      request.input.trim() ? 300 : 0,
    );
    return () => {
      cancelled=true;
      clearTimeout(timer);
      worker?.terminate();
    };
  }, [request]);

  function pasteExample() {
    setInput(getSampleJsonString(2));
    setOutput("");
    setError(null);
  }

  const formatJson = useCallback(async () => {
    try {
      setIsFormatting(true);
      setError(null);
      let parsed = readJson(input);
      if (sortKeys) {
        parsed = sortKeysRecursively(parsed);
      }
      const pretty = writeJson(parsed,indent);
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
          const parsed = readJson(input);

          switch (selectedFormat) {
            case "pretty":
              content = writeJson(parsed,indent);
              break;
            case "minified":
              content = writeJson(parsed,0);
              break;
            case "json":
              content = writeJson(parsed,indent);
              break;
            case "json5":
              content = writeJson(parsed,indent);
              mimeType = "application/json5;charset=utf-8";
              fileExtension = ".json5";
              break;
            case "yaml":
              content = jsonToYaml(nativeJson(input), indent);
              mimeType = "text/yaml;charset=utf-8";
              fileExtension = ".yaml";
              break;
            case "csv": {
              const csvResult = jsonToCsv(nativeJson(input));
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
              content = jsonToTypeScript(nativeJson(input), "Root");
              mimeType = "text/typescript;charset=utf-8";
              fileExtension = ".ts";
              break;
            default:
              content = writeJson(parsed,indent);
          }
        } catch (error) {
          toast.error(error instanceof Error ? error.message : "Conversion failed");
          return;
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
    [output, input, downloadFormat, downloadFilename, indent],
  );

  const handleShare = useCallback(() => {
    if (!input.trim()) {
      toast.error("No JSON data to share");
      return;
    }
    if(privateInput(input)){
      toast.error("Sharing disabled for decoded tokens");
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
          const parsed = readJson(input);
          setInput(writeJson(parsed,0));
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
      <EditorTools input={input} onChange={setInput} />
      <Suspense fallback={null}><SharedJsonLoader onLoadJson={handleLoadSharedJson} /></Suspense>

      {desktop ? (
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
      ) : (
        <div className="flex flex-col gap-4">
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
      )}

      <ShareDialog
        isOpen={isShareDialogOpen}
        onClose={() => setIsShareDialogOpen(false)}
        jsonData={input}
      />
    </>
  );
}
