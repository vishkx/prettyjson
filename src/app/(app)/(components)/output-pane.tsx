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
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { JsonTreeSkeleton } from "@/components/custom/skeletons";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useSettingsStore, type DownloadFormat } from "@/stores";
import JsonView from "@uiw/react-json-view";
import { lightTheme } from "@uiw/react-json-view/light";
import { vscodeTheme } from "@uiw/react-json-view/vscode";
import {
  ArrowDownAZ,
  Check,
  ChevronDown,
  ChevronDownSquare,
  ChevronUp,
  ChevronUpSquare,
  Copy,
  Download,
  FileText,
  Hash,
  Loader2,
  Maximize2,
  Palette,
  RotateCcw,
  Search,
  Share2,
  Sliders,
  TreePine,
  TriangleAlert,
  Type,
  X,
  Zap,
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
      // empty query: clear but don't search
      clearHighlights();
      setMatchCount(0);
      setMatchIndex(0);
      return;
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
    if (!hasOutput || error) return null;
    try {
      let parsed = JSON.parse(output);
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
            parsed = JSON.parse(parsed);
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

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="h-full flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
            <TreePine className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Tree</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <Sliders className="size-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-96 p-4" align="end">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-sm">JSON View Options</h4>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={resetToDefaults}
                        className="h-6 px-2 text-xs"
                      >
                        <RotateCcw className="size-3 mr-1" />
                        Reset
                      </Button>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs font-medium text-muted-foreground">
                        TREE VIEW
                      </Label>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setCollapsedLevel(Number.MAX_SAFE_INTEGER)
                          }
                          className="h-7 px-2 text-xs flex-1"
                          disabled={!hasOutput}
                        >
                          <ChevronUpSquare className="size-3 mr-1" />
                          Expand all
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCollapsedLevel(0)}
                          className="h-7 px-2 text-xs flex-1"
                          disabled={!hasOutput}
                        >
                          <ChevronDownSquare className="size-3 mr-1" />
                          Collapse all
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setCollapsedLevel(defaultValues.collapsedLevel)
                          }
                          className="h-7 px-2 text-xs flex-1"
                          disabled={!hasOutput}
                        >
                          <RotateCcw className="size-3 mr-1" />
                          Default
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs font-medium text-muted-foreground">
                        PRESETS
                      </Label>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => applyPreset("compact")}
                          className="h-7 px-2 text-xs flex-1"
                        >
                          <Zap className="size-3 mr-1" />
                          Compact
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => applyPreset("detailed")}
                          className="h-7 px-2 text-xs flex-1"
                        >
                          <Type className="size-3 mr-1" />
                          Detailed
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => applyPreset("large")}
                          className="h-7 px-2 text-xs flex-1"
                        >
                          <Palette className="size-3 mr-1" />
                          Large
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-3">
                        <Label className="text-xs font-medium text-muted-foreground">
                          DISPLAY
                        </Label>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <ArrowDownAZ className="size-4" />
                            <Label htmlFor="sort-keys" className="text-sm">
                              Sort Keys A-Z
                            </Label>
                          </div>
                          <Switch
                            id="sort-keys"
                            checked={sortKeys}
                            onCheckedChange={setSortKeys}
                          />
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Type className="size-4" />
                            <Label htmlFor="data-types" className="text-sm">
                              Show Data Types
                            </Label>
                          </div>
                          <Switch
                            id="data-types"
                            checked={showDataTypes}
                            onCheckedChange={setShowDataTypes}
                          />
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Hash className="size-4" />
                            <Label htmlFor="object-size" className="text-sm">
                              Show Object Size
                            </Label>
                          </div>
                          <Switch
                            id="object-size"
                            checked={showObjectSize}
                            onCheckedChange={setShowObjectSize}
                          />
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Zap className="size-4" />
                            <Label
                              htmlFor="highlight-updates"
                              className="text-sm"
                            >
                              Highlight Updates
                            </Label>
                          </div>
                          <Switch
                            id="highlight-updates"
                            checked={highlightUpdates}
                            onCheckedChange={setHighlightUpdates}
                          />
                        </div>
                      </div>

                      <div className="space-y-3">
                        <Label className="text-xs font-medium text-muted-foreground">
                          LAYOUT
                        </Label>
                        <div className="space-y-3">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <Label className="text-sm">Collapse Level</Label>
                              <span className="text-xs font-mono bg-muted px-2 py-1 rounded">
                                {collapsedLevel}
                              </span>
                            </div>
                            <Slider
                              value={[collapsedLevel]}
                              onValueChange={(value) =>
                                setCollapsedLevel(value[0])
                              }
                              max={5}
                              min={0}
                              step={1}
                              className="w-full"
                            />
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <Label className="text-sm">Text Length</Label>
                              <span className="text-xs font-mono bg-muted px-2 py-1 rounded">
                                {textLength}
                              </span>
                            </div>
                            <Slider
                              value={[textLength]}
                              onValueChange={(value) => setTextLength(value[0])}
                              max={300}
                              min={50}
                              step={10}
                              className="w-full"
                            />
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <Label className="text-sm">Font Size</Label>
                              <span className="text-xs font-mono bg-muted px-2 py-1 rounded">
                                {fontSize}px
                              </span>
                            </div>
                            <Slider
                              value={[fontSize]}
                              onValueChange={(value) => setFontSize(value[0])}
                              max={20}
                              min={10}
                              step={1}
                              className="w-full"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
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

            <div className="flex items-center gap-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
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
                  <Button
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
                    <Button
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
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => focusAndScrollToMatch(matchIndex - 1)}
                  disabled={matchCount === 0}
                >
                  <ChevronUp className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => focusAndScrollToMatch(matchIndex + 1)}
                  disabled={matchCount === 0}
                >
                  <ChevronDown className="h-4 w-4" />
                </Button>
                <Button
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
              ) : hasOutput && parsedJson ? (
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
                />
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
                <DialogTitle>Formatted JSON - Full Screen</DialogTitle>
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
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => focusAndScrollToMatch(matchIndex - 1)}
                          disabled={matchCount === 0}
                        >
                          <ChevronUp className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => focusAndScrollToMatch(matchIndex + 1)}
                          disabled={matchCount === 0}
                        >
                          <ChevronDown className="h-4 w-4" />
                        </Button>
                        <Button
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
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                          >
                            <Sliders className="size-4" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-96 p-4" align="end">
                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <h4 className="font-medium text-sm">
                                JSON View Options
                              </h4>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={resetToDefaults}
                                className="h-6 px-2 text-xs"
                              >
                                <RotateCcw className="size-3 mr-1" />
                                Reset
                              </Button>
                            </div>

                            <div className="space-y-2">
                              <Label className="text-xs font-medium text-muted-foreground">
                                TREE VIEW
                              </Label>
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    setCollapsedLevel(Number.MAX_SAFE_INTEGER)
                                  }
                                  className="h-7 px-2 text-xs flex-1"
                                  disabled={!hasOutput}
                                >
                                  <ChevronUpSquare className="size-3 mr-1" />
                                  Expand all
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setCollapsedLevel(0)}
                                  className="h-7 px-2 text-xs flex-1"
                                  disabled={!hasOutput}
                                >
                                  <ChevronDownSquare className="size-3 mr-1" />
                                  Collapse all
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    setCollapsedLevel(
                                      defaultValues.collapsedLevel
                                    )
                                  }
                                  className="h-7 px-2 text-xs flex-1"
                                  disabled={!hasOutput}
                                >
                                  <RotateCcw className="size-3 mr-1" />
                                  Default
                                </Button>
                              </div>
                            </div>

                            <div className="space-y-2">
                              <Label className="text-xs font-medium text-muted-foreground">
                                PRESETS
                              </Label>
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => applyPreset("compact")}
                                  className="h-7 px-2 text-xs flex-1"
                                >
                                  <Zap className="size-3 mr-1" />
                                  Compact
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => applyPreset("detailed")}
                                  className="h-7 px-2 text-xs flex-1"
                                >
                                  <Type className="size-3 mr-1" />
                                  Detailed
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => applyPreset("large")}
                                  className="h-7 px-2 text-xs flex-1"
                                >
                                  <Palette className="size-3 mr-1" />
                                  Large
                                </Button>
                              </div>
                            </div>

                            <div className="space-y-4">
                              <div className="space-y-3">
                                <Label className="text-xs font-medium text-muted-foreground">
                                  DISPLAY
                                </Label>
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <ArrowDownAZ className="size-4" />
                                    <Label
                                      htmlFor="dialog-sort-keys"
                                      className="text-sm"
                                    >
                                      Sort Keys A-Z
                                    </Label>
                                  </div>
                                  <Switch
                                    id="dialog-sort-keys"
                                    checked={sortKeys}
                                    onCheckedChange={setSortKeys}
                                  />
                                </div>

                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <Type className="size-4" />
                                    <Label
                                      htmlFor="data-types"
                                      className="text-sm"
                                    >
                                      Show Data Types
                                    </Label>
                                  </div>
                                  <Switch
                                    id="data-types"
                                    checked={showDataTypes}
                                    onCheckedChange={setShowDataTypes}
                                  />
                                </div>

                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <Hash className="size-4" />
                                    <Label
                                      htmlFor="object-size"
                                      className="text-sm"
                                    >
                                      Show Object Size
                                    </Label>
                                  </div>
                                  <Switch
                                    id="object-size"
                                    checked={showObjectSize}
                                    onCheckedChange={setShowObjectSize}
                                  />
                                </div>

                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <Zap className="size-4" />
                                    <Label
                                      htmlFor="highlight-updates"
                                      className="text-sm"
                                    >
                                      Highlight Updates
                                    </Label>
                                  </div>
                                  <Switch
                                    id="highlight-updates"
                                    checked={highlightUpdates}
                                    onCheckedChange={setHighlightUpdates}
                                  />
                                </div>
                              </div>

                              <div className="space-y-3">
                                <Label className="text-xs font-medium text-muted-foreground">
                                  LAYOUT
                                </Label>
                                <div className="space-y-3">
                                  <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                      <Label className="text-sm">
                                        Collapse Level
                                      </Label>
                                      <span className="text-xs font-mono bg-muted px-2 py-1 rounded">
                                        {collapsedLevel}
                                      </span>
                                    </div>
                                    <Slider
                                      value={[collapsedLevel]}
                                      onValueChange={(value) =>
                                        setCollapsedLevel(value[0])
                                      }
                                      max={5}
                                      min={0}
                                      step={1}
                                      className="w-full"
                                    />
                                  </div>

                                  <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                      <Label className="text-sm">
                                        Text Length
                                      </Label>
                                      <span className="text-xs font-mono bg-muted px-2 py-1 rounded">
                                        {textLength}
                                      </span>
                                    </div>
                                    <Slider
                                      value={[textLength]}
                                      onValueChange={(value) =>
                                        setTextLength(value[0])
                                      }
                                      max={300}
                                      min={50}
                                      step={10}
                                      className="w-full"
                                    />
                                  </div>

                                  <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                      <Label className="text-sm">
                                        Font Size
                                      </Label>
                                      <span className="text-xs font-mono bg-muted px-2 py-1 rounded">
                                        {fontSize}px
                                      </span>
                                    </div>
                                    <Slider
                                      value={[fontSize]}
                                      onValueChange={(value) =>
                                        setFontSize(value[0])
                                      }
                                      max={20}
                                      min={10}
                                      step={1}
                                      className="w-full"
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>

                    <div className="h-6 w-px bg-border"></div>

                    <div className="flex items-center gap-1">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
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
                          <Button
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
                            <Button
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
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden px-6 pb-6 gap-2">
              <div className="flex-1 min-h-0 flex flex-col">
                <Card
                  ref={dialogContainerRef}
                  className="flex-1 min-h-0 overflow-auto p-4 rounded-md h-full"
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
                  ) : hasOutput && parsedJson ? (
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
                    />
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
