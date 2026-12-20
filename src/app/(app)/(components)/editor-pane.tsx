"use client";

import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FetchUrlDialog } from "@/components/dialogs/fetch-url-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import DragDropOverlay from "@/components/custom/drag-drop-overlay";
import { useDragAndDrop } from "@/hooks/use-drag-and-drop";
import { Editor } from "@/components/custom/code-editor";
import { EditorSkeleton } from "@/components/custom/skeletons";
import {
  Check,
  Copy,
  FileText,
  Globe,
  Loader2,
  Maximize2,
  MoreHorizontal,
  Quote,
  Upload,
  X,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  escapeJsonString,
  unescapeJsonString,
  isAlreadyEscaped,
} from "@/lib/utils";
import { toast } from "sonner";

type EditorPaneProps = {
  input: string;
  onInputChange: (value: string) => void;
  onPasteExample: () => void;
  isFormatting: boolean;
  isAutoFormatting?: boolean;
  activeMode: "pretty" | "minify";
  onModeChange: (mode: "pretty" | "minify") => void;
};

export function EditorPane({
  input,
  onInputChange,
  onPasteExample,
  isAutoFormatting = false,
}: EditorPaneProps) {
  const isEmpty = useMemo(() => input.trim().length === 0, [input]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { resolvedTheme } = useTheme();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [isFetchUrlOpen, setIsFetchUrlOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async () => {
    if (isEmpty) return;
    try {
      await navigator.clipboard.writeText(input);
      setIsCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setIsCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const readFileIntoEditor = useCallback(
    async (file: File, resetInputEl?: HTMLInputElement | null) => {
      setIsUploadingFile(true);
      try {
        const text = await file.text();
        onInputChange(text);
      } finally {
        setIsUploadingFile(false);
        if (resetInputEl) {
          resetInputEl.value = "";
        }
      }
    },
    [onInputChange]
  );

  const clearInput = () => {
    onInputChange("");
  };

  // Handle dropped files
  const handleFileChange = useCallback(
    async (files: File[]) => {
      if (files.length === 0) return;
      const file = files[0];
      const accept = ["application/json", "text/plain"];
      const hasAllowedExt = /\.(json|txt)$/i.test(file.name);
      if (!accept.includes(file.type) && !hasAllowedExt) return;
      await readFileIntoEditor(file);
    },
    [readFileIntoEditor]
  );

  // Drag and drop functionality
  const { isDragOver, dragHandlers } = useDragAndDrop({
    onFilesDropped: handleFileChange,
  });

  const editorOptions = {
    minimap: { enabled: false },
    lineNumbers: "on" as const,
    scrollBeyondLastLine: false,
    wordWrap: "on" as const,
    renderWhitespace: "selection" as const,
    tabSize: 2,
    readOnly: isUploadingFile,
    automaticLayout: true,
    quickSuggestions: false,
    padding: { top: 8 },
  };

  const EmptyState = (
    <div className="absolute inset-0 grid place-items-center bg-muted/30 border border-dashed border-muted-foreground/30 rounded-md">
      <div className="text-center text-muted-foreground leading-relaxed">
        <FileText className="mx-auto size-12 opacity-60" />
        <p className="mt-3 px-4 text-sm font-medium">
          Start by pasting JSON, typing, or dropping a file
        </p>
        <div className="mt-4 flex items-center justify-center gap-2">
          <Button size="sm" variant="default" onClick={onPasteExample}>
            <FileText className="mr-2 h-4 w-4" /> Paste example
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              if (fileInputRef.current && !isUploadingFile) {
                fileInputRef.current.value = "";
                fileInputRef.current.click();
              }
            }}
            disabled={isUploadingFile}
          >
            <Upload className="mr-2 h-4 w-4" /> Upload file
          </Button>
        </div>
      </div>
    </div>
  );

  const LoadingOverlay = (
    <div className="absolute inset-0 rounded-md flex items-center justify-center bg-background/50 backdrop-blur-sm">
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span>Loading file...</span>
      </div>
    </div>
  );

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            Your JSON
          </span>
          {isAutoFormatting && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Loader2 className="h-3 w-3 animate-spin" />
              <span className="hidden sm:inline">Auto-formatting...</span>
              <span className="sm:hidden">Formatting...</span>
            </div>
          )}
        </div>
        <div
          className="flex items-center gap-1 sm:gap-2"
          id="tour-editor-actions"
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <Button aria-label="Copy input"
                variant={isCopied ? "default" : "ghost"}
                size="sm"
                onClick={handleCopy}
                disabled={isEmpty}
                className={`h-8 w-8 p-0 ${
                  isCopied
                    ? "bg-green-500/10 hover:bg-green-500/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800"
                    : ""
                }`}
              >
                {isCopied ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{isCopied ? "Copied!" : "Copy to clipboard"}</p>
            </TooltipContent>
          </Tooltip>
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
              <p>Expand editor</p>
            </TooltipContent>
          </Tooltip>

          <DropdownMenu>
            <Tooltip>
              <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                  <Button aria-label="Editor actions" variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
              </TooltipTrigger>
              <TooltipContent>
                <p>More options</p>
              </TooltipContent>
            </Tooltip>
            <DropdownMenuContent align="end" className="w-[12rem]">
              <DropdownMenuItem onClick={onPasteExample}>
                <FileText className="mr-2 h-4 w-4" />
                Paste Example
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => {
                  if (fileInputRef.current && !isUploadingFile) {
                    fileInputRef.current.value = "";
                    fileInputRef.current.click();
                  }
                }}
                disabled={isUploadingFile}
              >
                {isUploadingFile ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="mr-2 h-4 w-4" />
                )}
                {isUploadingFile ? "Uploading..." : "Upload File"}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={clearInput} disabled={isEmpty}>
                <X className="mr-2 h-4 w-4" />
                Clear Input
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setIsFetchUrlOpen(true)}>
                <Globe className="mr-2 h-4 w-4" />
                Fetch from URL
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  if (!isEmpty) {
                    if (isAlreadyEscaped(input)) {
                      toast.info("Already escaped");
                      return;
                    }
                    const escaped = escapeJsonString(input);
                    onInputChange(escaped);
                    toast.success("String escaped");
                  }
                }}
                disabled={isEmpty}
              >
                <Quote className="mr-2 h-4 w-4" />
                Escape String
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  if (!isEmpty) {
                    const unescaped = unescapeJsonString(input);
                    onInputChange(unescaped);
                    toast.success("String unescaped");
                  }
                }}
                disabled={isEmpty}
              >
                <Quote className="mr-2 h-4 w-4 rotate-180" />
                Unescape String
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <input
            ref={fileInputRef}
            aria-label="Upload JSON" type="file"
            accept="application/json,.json,.txt"
            className="sr-only"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              await readFileIntoEditor(file, e.currentTarget);
            }}
          />
        </div>
      </div>

      <div className="relative" {...dragHandlers}>
        <div
          id="tour-editor-pane"
          className={`h-[60vh] md:h-[70vh] rounded-md overflow-hidden relative border border-muted`}
        >
          {isEmpty ? (
            EmptyState
          ) : input.length >= 500000 ? (
            <Textarea aria-label="Large JSON input" spellCheck={false} wrap="off" className="size-full field-sizing-fixed resize-none p-3 font-mono text-xs" value={input} onChange={e=>onInputChange(e.target.value)} />
          ) : (
            <Editor
              height="100%"
              defaultLanguage="json"
              value={input}
              onChange={(v) => onInputChange(v ?? "")}
              options={editorOptions}
              theme={resolvedTheme === "dark" ? "vs-dark" : "light"}
              loading={<EditorSkeleton />}
            />
          )}
        </div>

        {isUploadingFile && LoadingOverlay}
        <DragDropOverlay
          isDragOver={isDragOver}
          title="Drop JSON file"
          description="Drop a JSON or TXT file to load it into the editor"
        />
      </div>

      <Dialog open={isExpanded} onOpenChange={setIsExpanded}>
        <DialogContent className="!max-w-[95vw] !w-[95vw] h-[95vh] flex flex-col overflow-hidden">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle>JSON Editor - Full Screen</DialogTitle>
          </DialogHeader>
          <div className="flex-1 flex flex-col gap-4 min-h-0 overflow-hidden">
            <div className="flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-muted-foreground">
                  Your JSON
                </span>
                {isAutoFormatting && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    <span>Auto-formatting...</span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button aria-label="Copy input"
                      variant={isCopied ? "default" : "ghost"}
                      size="sm"
                      onClick={handleCopy}
                      disabled={isEmpty}
                      className={`h-8 w-8 p-0 ${
                        isCopied
                          ? "bg-green-500/10 hover:bg-green-500/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800"
                          : ""
                      }`}
                    >
                      {isCopied ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{isCopied ? "Copied!" : "Copy to clipboard"}</p>
                  </TooltipContent>
                </Tooltip>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button aria-label="Editor actions" variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={onPasteExample}>
                      <FileText className="mr-2 h-4 w-4" />
                      Paste Example
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        if (fileInputRef.current && !isUploadingFile) {
                          fileInputRef.current.value = "";
                          fileInputRef.current.click();
                        }
                      }}
                      disabled={isUploadingFile}
                    >
                      {isUploadingFile ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="mr-2 h-4 w-4" />
                      )}
                      {isUploadingFile ? "Uploading..." : "Upload File"}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={clearInput} disabled={isEmpty}>
                      <X className="mr-2 h-4 w-4" />
                      Clear Input
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setIsFetchUrlOpen(true)}>
                      <Globe className="mr-2 h-4 w-4" />
                      Fetch from URL
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <div className="flex-1 min-h-0 relative" {...dragHandlers}>
              <div
                className={`absolute inset-0 rounded-md overflow-hidden border border-muted`}
              >
                {isEmpty ? (
                  EmptyState
                ) : input.length >= 500000 ? (
                  <Textarea aria-label="Large JSON input" spellCheck={false} wrap="off" className="size-full field-sizing-fixed resize-none p-3 font-mono text-xs" value={input} onChange={e=>onInputChange(e.target.value)} />
                ) : (
                  <Editor
                    height="100%"
                    defaultLanguage="json"
                    value={input}
                    onChange={(v) => onInputChange(v ?? "")}
                    options={editorOptions}
                    theme={resolvedTheme === "dark" ? "vs-dark" : "light"}
                    loading={<EditorSkeleton />}
                  />
                )}
              </div>

              {isUploadingFile && LoadingOverlay}
              <DragDropOverlay
                isDragOver={isDragOver}
                title="Drop JSON file"
                description="Drop a JSON or TXT file to load it into the editor"
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <FetchUrlDialog
        open={isFetchUrlOpen}
        onOpenChange={setIsFetchUrlOpen}
        onJsonFetched={onInputChange}
      />
    </div>
  );
}
