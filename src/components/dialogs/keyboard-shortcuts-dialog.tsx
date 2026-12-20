"use client";

import { Kbd } from "@/components/ui/kbd";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Keyboard, CornerDownLeft } from "lucide-react";
import { useEffect, useState, useSyncExternalStore, useCallback } from "react";

// Keyboard shortcuts data organized by category
const shortcuts = [
  {
    category: "Formatter tabs",
    items: [
      { keys: ["Ctrl", "K"], macKeys: ["Command", "K"], description: "Open command palette" },
      { keys: ["Alt", "N"], macKeys: ["Option", "N"], description: "Open a new tab" },
      { keys: ["Alt", "W"], macKeys: ["Option", "W"], description: "Close the active tab" },
      { keys: ["Alt", "1-9"], macKeys: ["Option", "1-9"], description: "Switch to a tab" },
    ],
  },
  {
    category: "Formatting",
    items: [
      {
        keys: ["Ctrl", "Enter"],
        macKeys: ["⌘", "Enter"],
        description: "Format JSON with pretty print",
      },
      {
        keys: ["Ctrl", "M"],
        macKeys: ["⌘", "M"],
        description: "Minify JSON",
      },
    ],
  },
  {
    category: "Search",
    items: [
      {
        keys: ["Ctrl", "F"],
        macKeys: ["⌘", "F"],
        description: "Open find in output",
      },
      {
        keys: ["Esc"],
        macKeys: ["Esc"],
        description: "Close find panel",
      },
      {
        keys: ["↑", "↓"],
        macKeys: ["↑", "↓"],
        description: "Navigate search results",
      },
    ],
  },
  {
    category: "Help",
    items: [
      {
        keys: ["?"],
        macKeys: ["?"],
        description: "Show keyboard shortcuts",
      },
    ],
  },
];

interface KeyboardShortcutsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function KeyCombo({
  keys,
  macKeys,
  isMac,
}: {
  keys: string[];
  macKeys: string[];
  isMac: boolean;
}) {
  // Use keys for SSR and initial render, switch to macKeys after hydration if on Mac
  const displayKeys = isMac ? macKeys : keys;

  return (
    <div className="flex items-center gap-1">
      {displayKeys.map((key, idx) => (
        <span key={idx} className="flex items-center gap-1">
          {idx > 0 && <span className="text-muted-foreground text-xs">+</span>}
          <Kbd className="inline-flex items-center justify-center min-w-[28px] h-7 px-2 text-xs font-medium font-mono bg-muted/80 border border-border rounded-md shadow-sm text-foreground">
            {key === "Enter" ? (
              <span className="flex items-center gap-1">
                <CornerDownLeft className="size-3" />
              </span>
            ) : (
              key
            )}
          </Kbd>
        </span>
      ))}
    </div>
  );
}

export function KeyboardShortcutsDialog({
  open,
  onOpenChange,
}: KeyboardShortcutsDialogProps) {
  const isMac = useSyncExternalStore(
    () => () => {},
    () => /Mac|iPhone|iPad|iPod/.test(navigator.platform),
    () => false
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="size-5" />
            Keyboard Shortcuts
          </DialogTitle>
          <DialogDescription>
            Use these shortcuts to speed up your workflow
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-2">
          {shortcuts.map((section) => (
            <div key={section.category} className="space-y-3">
              <h3 className="text-xs font-semibold uppercase text-muted-foreground tracking-wide flex items-center gap-2">
                {section.category}
              </h3>
              <div className="space-y-2">
                {section.items.map((shortcut, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                  >
                    <span className="text-sm text-foreground">
                      {shortcut.description}
                    </span>
                    <KeyCombo
                      keys={shortcut.keys}
                      macKeys={shortcut.macKeys}
                      isMac={isMac}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <DialogFooter className="sm:justify-center">
          <p className="text-xs text-muted-foreground text-center">
            Press{" "}
            <Kbd className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[10px] font-medium font-mono bg-muted/80 border border-border rounded shadow-sm">
              ?
            </Kbd>{" "}
            anytime to toggle this help
          </p>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Custom hook for managing keyboard shortcuts dialog
export function useKeyboardShortcutsDialog() {
  const [isOpen, setIsOpen] = useState(false);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Check if the target is an input, textarea, or contenteditable
      const target = e.target as HTMLElement;
      const isInputField =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.contentEditable === "true" ||
        target.closest('[role="textbox"]') ||
        target.closest(".monaco-editor");

      // Only trigger on "?" key when not in an input field
      if (e.key === "?" && !isInputField) {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }

      // Also allow Escape to close
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    },
    [isOpen]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return {
    isOpen,
    setIsOpen,
    openDialog: () => setIsOpen(true),
    closeDialog: () => setIsOpen(false),
  };
}
