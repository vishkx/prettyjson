"use client";

import { DownloadOptionsDialog } from "@/components/dialogs/download-options-dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";

import { JsonTreeSkeleton } from "@/components/custom/skeletons";
import { JsonViewOptionsContent } from "./json-view-options-content";
import { useSettingsStore, type DownloadFormat } from "@/stores";
import { nativeJson } from "@/lib/exact-json";
import JsonView from "@uiw/react-json-view";
import { lightTheme } from "@uiw/react-json-view/light";
import { vscodeTheme } from "@uiw/react-json-view/vscode";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileText,
  Loader2,
  Maximize2,
  RotateCcw,
  Search,
  Share2,
  Sliders,
  TreePine,
  TriangleAlert,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type OutputPaneProps = {
  output: string;
  error: string | null;
  onCopy: () => void;
  onDownload: (format?: DownloadFormat, filename?: string) => void;
  onShare?: () => void;
  isDark: boolean;
  isFormatting?: boolean;
  isAutoFormatting?: boolean;
};

export function OutputPane({
  output,
  error,
  onCopy,
  onDownload,
  onShare,
  isDark,
  isFormatting = false,
  isAutoFormatting = false,
}: OutputPaneProps) {
  const { sortKeys, setSortKeys, downloadFormat, downloadFilename } =
    useSettingsStore();
  const hasOutput = useMemo(() => output.trim().length > 0, [output]);
  const [isCopied, setIsCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isCopying, setIsCopying] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [showDownloadOptions, setShowDownloadOptions] = useState(false);
  const [isOptionsDrawerOpen, setIsOptionsDrawerOpen] = useState(false);
  // Find UI state
  const [isFindOpen, setIsFindOpen] = useState(false);
  const [findQuery, setFindQuery] = useState("");
  const [matchIndex, setMatchIndex] = useState(0);
  const [matchCount, setMatchCount] = useState(0);
  const findInputRef = useRef<HTMLInputElement | null>(null);
  const inlineContainerRef = useRef<HTMLDivElement | null>(null);
  const dialogContainerRef = useRef<HTMLDivElement | null>(null);
  const matchElementsRef = useRef<HTMLElement[]>([]);
  const highlightedElRef = useRef<HTMLElement | null>(null);
  const isSearchActive = useMemo<boolean>(
    () => isFindOpen && findQuery.trim().length > 0,
    [isFindOpen, findQuery]
  );

  // JSON view options for dialog
  const [showDataTypes, setShowDataTypes] = useState(false);
  const [showObjectSize, setShowObjectSize] = useState(true);
  const [collapsedLevel, setCollapsedLevel] = useState(2);
  const [textLength, setTextLength] = useState(150);
  const [fontSize, setFontSize] = useState(14);
  const [highlightUpdates, setHighlightUpdates] = useState(true);

  // Default values for reset
  const defaultValues = {
    showDataTypes: false,
    showObjectSize: true,
    collapsedLevel: 2,
    textLength: 150,
    fontSize: 14,
    highlightUpdates: true,
  };

  const resetToDefaults = () => {
    setShowDataTypes(defaultValues.showDataTypes);
    setShowObjectSize(defaultValues.showObjectSize);
    setCollapsedLevel(defaultValues.collapsedLevel);
    setTextLength(defaultValues.textLength);
    setFontSize(defaultValues.fontSize);
    setHighlightUpdates(defaultValues.highlightUpdates);
  };

  const applyPreset = (preset: "compact" | "detailed" | "large") => {
    switch (preset) {
      case "compact":
        setCollapsedLevel(1);
        setTextLength(80);
        setFontSize(12);
        setShowDataTypes(false);
        setShowObjectSize(false);
        break;
      case "detailed":
        setCollapsedLevel(0);
        setTextLength(200);
        setFontSize(14);
        setShowDataTypes(true);
        setShowObjectSize(true);
        break;
      case "large":
        setCollapsedLevel(2);
        setTextLength(150);
        setFontSize(18);
        setShowDataTypes(false);
        setShowObjectSize(true);
        break;
    }
  };

  // Reset copied state after 2 seconds
  useEffect(() => {
    if (isCopied) {
      const timer = setTimeout(() => {
        setIsCopied(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isCopied]);

  const handleCopy = async () => {
    setIsCopying(true);
    try {
      await onCopy();
      setIsCopied(true);
    } finally {
      setIsCopying(false);
    }
  };

  const handleDownloadWithOptions = async (
    format: DownloadFormat,
    filename: string
  ) => {
    setIsDownloading(true);
    try {
      await onDownload(format, filename);
    } finally {
      setIsDownloading(false);
    }
  };
  const clearHighlights = () => {
    // Remove classes from all previously matched elements
    for (const el of matchElementsRef.current) {
      el.classList.remove(
        "pj-find-match",
        "pj-find-current",
        "bg-yellow-100",
        "bg-yellow-200",
        "dark:bg-yellow-800",
        "dark:bg-yellow-900",
        "rounded-[2px]"
      );
    }
    highlightedElRef.current?.classList.remove(
      "pj-find-current",
      "bg-yellow-200",
      "dark:bg-yellow-900",
      "rounded-[2px]"
    );
    highlightedElRef.current = null;
  };

  const runSearch = useCallback(
    (container: HTMLElement | null, query: string) => {
      clearHighlights();
      matchElementsRef.current = [];
      setMatchCount(0);
      setMatchIndex(0);
      if (!container || !query.trim()) return;
      const q = query.toLowerCase();
      // Collect leaf-ish nodes to reduce noise
      const candidates = Array.from(
        container.querySelectorAll<HTMLElement>("*")
      ).filter((el) => {
        if (!el.textContent) return false;
        // Skip large containers; prefer smaller spans
        const tag = el.tagName.toLowerCase();
        if (
          ["div", "ul", "ol", "li", "section", "article"].includes(tag) &&
          el.children.length > 1
        )
          return false;
        return true;
      });
      for (const el of candidates) {
        const text = el.textContent?.toLowerCase() ?? "";
        if (text.includes(q)) {
          matchElementsRef.current.push(el);
          if (matchElementsRef.current.length >= 500) break; // safety cap
        }
      }
      // Add subtle highlight to all matches
      for (const el of matchElementsRef.current) {
        el.classList.add(
          "pj-find-match",
          "bg-yellow-100",
          "dark:bg-yellow-800",
          "rounded-[2px]"
        );
      }
      setMatchCount(matchElementsRef.current.length);
    },
    []
  );

  const focusAndScrollToMatch = (index: number) => {
    const list = matchElementsRef.current;
    if (list.length === 0) return;
    const safeIndex = ((index % list.length) + list.length) % list.length;
    setMatchIndex(safeIndex);
    const el = list[safeIndex];
    // highlight current
    if (highlightedElRef.current) {
      // downgrade previous current to regular match highlight
      highlightedElRef.current.classList.remove(
        "pj-find-current",
        "bg-yellow-200",
        "dark:bg-yellow-900"
      );
      highlightedElRef.current.classList.add(
        "pj-find-match",
        "bg-yellow-100",
        "dark:bg-yellow-800"
      );
    }
    el.classList.add(
      "pj-find-current",
      "bg-yellow-200",
      "dark:bg-yellow-900",
      "rounded-[2px]"
    );
    highlightedElRef.current = el;
    // scroll into view within nearest scroll container
    el.scrollIntoView({ block: "center", inline: "nearest" });
  };

  // Re-run search when query/output changes or when dialog toggles
  useEffect(() => {
    const container = isExpanded
      ? dialogContainerRef.current
      : inlineContainerRef.current;
    if (!isSearchActive) {
      clearHighlights();
      const frame = requestAnimationFrame(() => {
        setMatchCount(0);
        setMatchIndex(0);
      });
      return () => cancelAnimationFrame(frame);
    }
    // Delay until after DOM updates so JsonView content is present
    let raf2: number | null = null;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() =>
        runSearch(container as HTMLElement | null, findQuery)
      );
    });
    return () => {
      cancelAnimationFrame(raf1);
      if (raf2 !== null) cancelAnimationFrame(raf2);
    };
  }, [isSearchActive, findQuery, output, error, isExpanded, runSearch]);

  // Jump to first match on new search
  useEffect(() => {
    if (matchCount > 0) {
      focusAndScrollToMatch(0);
    } else {
      clearHighlights();
    }
  }, [matchCount]);

  // Keyboard shortcut: Ctrl/Cmd+F to open find
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
        e.preventDefault();
        // If user has a selection, use it as the query
        const selection =
          (typeof window !== "undefined"
            ? window.getSelection()?.toString()
            : "") || "";
        const selectedText = selection.trim();
        setIsFindOpen(true);
        if (selectedText.length > 0) {
          setFindQuery(selectedText);
        }
        setTimeout(() => {
          if (findInputRef.current) {
            findInputRef.current.focus();
            if (selectedText.length > 0) {
              // Optionally select the text in the input for quick overwrite
              findInputRef.current.select();
            }
          }
        }, 0);
      }
      if (e.key === "Escape" && isFindOpen) {
        setIsFindOpen(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isFindOpen]);

  // Parse JSON for tree view (recursively parse escaped JSON strings)
  const parsedJson = useMemo(() => {
    if (!hasOutput || error || output.length >= 100000) return null;
    try {
      let parsed = nativeJson(output);
      // If the parsed result is a string that looks like JSON, try to parse it
      // This handles escaped JSON strings like "{\"name\": \"John\"}"
      while (typeof parsed === "string") {
        const trimmed = parsed.trim();
        // Check if it looks like JSON (starts with { or [)
        if (
          (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
          (trimmed.startsWith("[") && trimmed.endsWith("]"))
        ) {
          try {
            parsed = nativeJson(parsed);
          } catch {
            // Not valid JSON inside, stop trying
            break;
          }
        } else {
          // Not a JSON-like string, stop
          break;
        }
      }
      return parsed;
    } catch {
      return null;
    }
  }, [output, hasOutput, error]);

  const textPreview = (
    <pre className="p-3 font-mono text-xs whitespace-pre">
      {output.length > 100000 ? output.slice(0,100000) + "\n… Preview limited to 100,000 characters. Copy or download for full output." : output}
    </pre>
  );
  const treeView = parsedJson && (
    <JsonView
                  value={parsedJson}
                  style={{
                    ...(isDark ? vscodeTheme : lightTheme),
                    backgroundColor: "transparent",
                    fontSize: `${fontSize}px`,
                  }}
                  collapsed={isSearchActive ? false : collapsedLevel}
                  displayDataTypes={showDataTypes}
                  displayObjectSize={showObjectSize}
                  enableClipboard={true}
                  shortenTextAfterLength={textLength}
                  indentWidth={15}
                  highlightUpdates={highlightUpdates}
                >
      <JsonView.Null render={(_, info) => info.type === "value" && !showDataTypes ? <span className="text-muted-foreground">null</span> : undefined} />
    </JsonView>
  );

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="h-full flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
            <TreePine className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Tree</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1" id="tour-output-settings">
              <Drawer
                direction="right"
                open={isOptionsDrawerOpen}
                onOpenChange={setIsOptionsDrawerOpen}
              >
                <DrawerTrigger asChild>
                  <Button aria-label="Display settings" variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <Sliders className="size-4" />
                  </Button>
                </DrawerTrigger>
                <DrawerContent className="h-full w-80 sm:w-96">
                  <DrawerHeader className="flex flex-row items-center justify-between">
                    <DrawerTitle>JSON View Options</DrawerTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={resetToDefaults}
                      className="h-6 px-2 text-xs"
                    >
                      <RotateCcw className="size-3 mr-1" />
                      Reset
                    </Button>
                  </DrawerHeader>
                  <JsonViewOptionsContent
                    sortKeys={sortKeys}
                    setSortKeys={setSortKeys}
                    showDataTypes={showDataTypes}
                    setShowDataTypes={setShowDataTypes}
                    showObjectSize={showObjectSize}
                    setShowObjectSize={setShowObjectSize}
                    highlightUpdates={highlightUpdates}
                    setHighlightUpdates={setHighlightUpdates}
                    collapsedLevel={collapsedLevel}
                    setCollapsedLevel={setCollapsedLevel}
                    textLength={textLength}
                    setTextLength={setTextLength}
                    fontSize={fontSize}
                    setFontSize={setFontSize}
                    hasOutput={hasOutput}
                    defaultCollapsedLevel={defaultValues.collapsedLevel}
                    applyPreset={applyPreset}
                  />
                  <DrawerFooter>
                    <DrawerClose asChild>
                      <Button className="w-full">Done</Button>
                    </DrawerClose>
                  </DrawerFooter>
                </DrawerContent>
              </Drawer>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button aria-label="Open full screen"
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsExpanded(true)}
                    className="h-8 w-8 p-0"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Expand output</p>
                </TooltipContent>
              </Tooltip>
            </div>

            <div className="h-6 w-px bg-border"></div>

            <div className="flex items-center gap-1" id="tour-output-actions">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button aria-label="Copy output"
                    variant={isCopied ? "default" : "ghost"}
                    size="sm"
                    onClick={handleCopy}
                    disabled={!hasOutput || isCopying}
                    className={`h-8 w-8 p-0 ${
                      isCopied
                        ? "bg-green-500/10 hover:bg-green-500/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800"
                        : ""
                    }`}
                  >
                    {isCopying ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : isCopied ? (
                      <Check className="size-4" />
                    ) : (
                      <Copy className="size-4" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>
                    {isCopying
                      ? "Copying to clipboard..."
                      : isCopied
                      ? "Copied to clipboard!"
                      : "Copy formatted JSON to clipboard"}
                  </p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button aria-label="Download JSON"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowDownloadOptions(true)}
                    disabled={!hasOutput || isDownloading}
                    className="h-8 w-8 p-0"
                  >
                    {isDownloading ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Download className="size-4" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>
                    {isDownloading
                      ? "Preparing download..."
                      : "Download formatted JSON as a file"}
                  </p>
                </TooltipContent>
              </Tooltip>
              {onShare && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button aria-label="Share JSON"
                      variant="ghost"
                      size="sm"
                      onClick={onShare}
                      disabled={!hasOutput}
                      className="h-8 w-8 p-0"
                    >
                      <Share2 className="size-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Share JSON data with a link</p>
                  </TooltipContent>
                </Tooltip>
              )}
            </div>
          </div>
        </div>

        <div className="flex-1">
          <div className="relative h-[60vh] md:h-[70vh]">
            {isFindOpen && (
              <div className="absolute right-3 top-2 z-10 flex items-center gap-1 rounded-md border bg-background p-1 shadow-sm">
                <Search className="h-4 w-4 text-muted-foreground ml-1" />
                <Input
                  ref={findInputRef}
                  value={findQuery}
                  onChange={(e) => setFindQuery(e.target.value)}
                  placeholder="Find..."
                  className="h-7 w-40 text-xs"
                />
                <span className="px-2 text-xs text-muted-foreground whitespace-nowrap">
                  {matchCount === 0
                    ? "0/0"
                    : `${Math.min(matchIndex + 1, matchCount)}/${matchCount}`}
                </span>
                <Button aria-label="Previous match"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => focusAndScrollToMatch(matchIndex - 1)}
                  disabled={matchCount === 0}
                >
                  <ChevronUp className="h-4 w-4" />
                </Button>
                <Button aria-label="Next match"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => focusAndScrollToMatch(matchIndex + 1)}
                  disabled={matchCount === 0}
                >
                  <ChevronDown className="h-4 w-4" />
                </Button>
                <Button aria-label="Close search"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => {
                    setIsFindOpen(false);
                    setFindQuery("");
                    clearHighlights();
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}
            <Card
              id="tour-output-pane"
              ref={inlineContainerRef}
              className="h-full overflow-auto p-4 rounded-md border ring-0"
            >
              {isFormatting ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-sm text-muted-foreground mb-4">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>
                      {isAutoFormatting
                        ? "Auto-formatting JSON..."
                        : "Processing JSON..."}
                    </span>
                  </div>
                  <JsonTreeSkeleton />
                </div>
              ) : error ? (
                <Alert variant="destructive">
                  <TriangleAlert />
                  <AlertTitle>Invalid JSON</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              ) : hasOutput && (parsedJson === null || typeof parsedJson !== "object") ? (
                textPreview
              ) : hasOutput && parsedJson ? (
                treeView
              ) : hasOutput ? (
                <Alert variant="destructive">
                  <TriangleAlert />
                  <AlertTitle>Invalid JSON</AlertTitle>
                  <AlertDescription>
                    Unable to parse JSON for tree view
                  </AlertDescription>
                </Alert>
              ) : (
                <div className="text-muted-foreground grid h-full place-items-center text-center text-sm">
                  <div className="flex flex-col items-center gap-3">
                    <FileText className="size-12 opacity-50" />
                    <div>
                      <p className="mb-1 font-medium">No output yet</p>
                      <p>Paste JSON on the left and click Prettify.</p>
                    </div>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>

      <Dialog open={isExpanded} onOpenChange={setIsExpanded}>
        <DialogContent className="!max-w-[95vw] !w-[95vw] !h-[95vh] flex flex-col !p-0 overflow-hidden">
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden gap-2">
            <DialogHeader className="flex-shrink-0 p-4 pb-2 border-b">
              <div className="flex items-center gap-10">
                <DialogTitle>
                  Formatted{" "}
                  <span className="hidden sm:inline"> JSON - Full Screen</span>
                </DialogTitle>
                <div className="flex items-center gap-4">
                  <div className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                    <TreePine className="h-4 w-4" />
                    <span className="hidden sm:inline">Tree</span>
                  </div>
                  <div className="flex items-center gap-3">
                    {isFindOpen && (
                      <div className="flex items-center gap-1 rounded-md border bg-background p-1 shadow-sm">
                        <Search className="h-4 w-4 text-muted-foreground ml-1" />
                        <Input
                          ref={findInputRef}
                          value={findQuery}
                          onChange={(e) => setFindQuery(e.target.value)}
                          placeholder="Find..."
                          className="h-7 w-40 text-xs"
                        />
                        <span className="px-2 text-xs text-muted-foreground whitespace-nowrap">
                          {matchCount === 0
                            ? "0/0"
                            : `${Math.min(
                                matchIndex + 1,
                                matchCount
                              )}/${matchCount}`}
                        </span>
                        <Button aria-label="Previous match"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => focusAndScrollToMatch(matchIndex - 1)}
                          disabled={matchCount === 0}
                        >
                          <ChevronUp className="h-4 w-4" />
                        </Button>
                        <Button aria-label="Next match"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => focusAndScrollToMatch(matchIndex + 1)}
                          disabled={matchCount === 0}
                        >
                          <ChevronDown className="h-4 w-4" />
                        </Button>
                        <Button aria-label="Close search"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => {
                            setIsFindOpen(false);
                            setFindQuery("");
                            clearHighlights();
                          }}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    )}

                    <div className="flex items-center gap-1">
                      <Drawer
                        direction="right"
                        open={isOptionsDrawerOpen}
                        onOpenChange={setIsOptionsDrawerOpen}
                      >
                        <DrawerTrigger asChild>
                          <Button aria-label="Display settings"
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                          >
                            <Sliders className="size-4" />
                          </Button>
                        </DrawerTrigger>
                        <DrawerContent className="h-full w-80 sm:w-96">
                          <DrawerHeader className="flex flex-row items-center justify-between">
                            <DrawerTitle>JSON View Options</DrawerTitle>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={resetToDefaults}
                              className="h-6 px-2 text-xs"
                            >
                              <RotateCcw className="size-3 mr-1" />
                              Reset
                            </Button>
                          </DrawerHeader>
                          <JsonViewOptionsContent
                            sortKeys={sortKeys}
                            setSortKeys={setSortKeys}
                            showDataTypes={showDataTypes}
                            setShowDataTypes={setShowDataTypes}
                            showObjectSize={showObjectSize}
                            setShowObjectSize={setShowObjectSize}
                            highlightUpdates={highlightUpdates}
                            setHighlightUpdates={setHighlightUpdates}
                            collapsedLevel={collapsedLevel}
                            setCollapsedLevel={setCollapsedLevel}
                            textLength={textLength}
                            setTextLength={setTextLength}
                            fontSize={fontSize}
                            setFontSize={setFontSize}
                            hasOutput={hasOutput}
                            defaultCollapsedLevel={defaultValues.collapsedLevel}
                            applyPreset={applyPreset}
                            idPrefix="dialog-"
                          />
                          <DrawerFooter>
                            <DrawerClose asChild>
                              <Button className="w-full">Done</Button>
                            </DrawerClose>
                          </DrawerFooter>
                        </DrawerContent>
                      </Drawer>
                    </div>

                    <div className="h-6 w-px bg-border"></div>

                    <div className="flex items-center gap-1">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button aria-label="Copy output"
                            variant={isCopied ? "default" : "ghost"}
                            size="sm"
                            onClick={handleCopy}
                            disabled={!hasOutput || isCopying}
                            className={`h-8 w-8 p-0 ${
                              isCopied
                                ? "bg-green-500/10 hover:bg-green-500/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800"
                                : ""
                            }`}
                          >
                            {isCopying ? (
                              <Loader2 className="size-4 animate-spin" />
                            ) : isCopied ? (
                              <Check className="size-4" />
                            ) : (
                              <Copy className="size-4" />
                            )}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>
                            {isCopying
                              ? "Copying to clipboard..."
                              : isCopied
                              ? "Copied to clipboard!"
                              : "Copy formatted JSON to clipboard"}
                          </p>
                        </TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button aria-label="Download JSON"
                            variant="ghost"
                            size="sm"
                            onClick={() => setShowDownloadOptions(true)}
                            disabled={!hasOutput || isDownloading}
                            className="h-8 w-8 p-0"
                          >
                            {isDownloading ? (
                              <Loader2 className="size-4 animate-spin" />
                            ) : (
                              <Download className="size-4" />
                            )}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>
                            {isDownloading
                              ? "Preparing download..."
                              : "Download formatted JSON as a file"}
                          </p>
                        </TooltipContent>
                      </Tooltip>
                      {onShare && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button aria-label="Share JSON"
                              variant="ghost"
                              size="sm"
                              onClick={onShare}
                              disabled={!hasOutput}
                              className="h-8 w-8 p-0"
                            >
                              <Share2 className="size-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Share JSON data with a link</p>
                          </TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </DialogHeader>
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden px-2 sm:px-6 pb-6 gap-2">
              <div className="flex-1 min-h-0 flex flex-col">
                <Card
                  ref={dialogContainerRef}
                  className="flex-1 min-h-0 overflow-auto p-4 rounded-md h-full border ring-0"
                >
                  {isFormatting ? (
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 text-sm text-muted-foreground mb-4">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>
                          {isAutoFormatting
                            ? "Auto-formatting JSON..."
                            : "Processing JSON..."}
                        </span>
                      </div>
                      <JsonTreeSkeleton />
                    </div>
                  ) : error ? (
                    <Alert variant="destructive">
                      <TriangleAlert />
                      <AlertTitle>Invalid JSON</AlertTitle>
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  ) : hasOutput && (parsedJson === null || typeof parsedJson !== "object") ? (
                textPreview
              ) : hasOutput && parsedJson ? (
                treeView
                  ) : hasOutput ? (
                    <Alert variant="destructive">
                      <TriangleAlert />
                      <AlertTitle>Invalid JSON</AlertTitle>
                      <AlertDescription>
                        Unable to parse JSON for tree view
                      </AlertDescription>
                    </Alert>
                  ) : (
                    <div className="text-muted-foreground grid h-full place-items-center text-center text-sm">
                      <div className="flex flex-col items-center gap-3">
                        <FileText className="size-12 opacity-50" />
                        <div>
                          <p className="mb-1 font-medium">No output yet</p>
                          <p>Paste JSON on the left and click Prettify.</p>
                        </div>
                      </div>
                    </div>
                  )}
                </Card>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <DownloadOptionsDialog
        open={showDownloadOptions}
        onOpenChange={setShowDownloadOptions}
        onDownload={handleDownloadWithOptions}
        currentFormat={downloadFormat}
        currentFilename={downloadFilename}
      />
    </div>
  );
}
