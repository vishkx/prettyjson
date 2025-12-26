"use client";

import { Keyboard } from "lucide-react";
import {
  KeyboardShortcutsDialog,
  useKeyboardShortcutsDialog,
} from "@/components/dialogs/keyboard-shortcuts-dialog";

export function KeyboardShortcutsTrigger() {
  const { isOpen, setIsOpen } = useKeyboardShortcutsDialog();

  return (
    <>
      <p className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground/70">
        <Keyboard className="size-3" />
        Press{" "}
        <kbd className="inline-flex items-center justify-center min-w-[18px] h-4 px-1 text-[10px] font-medium font-mono bg-muted/60 border border-border/50 rounded shadow-[0_1px_0_1px_rgba(0,0,0,0.02)] text-muted-foreground">
          ?
        </kbd>{" "}
        for{" "}
        <button
          onClick={() => setIsOpen(true)}
          className="underline underline-offset-2 hover:text-foreground transition-colors cursor-pointer"
        >
          shortcuts
        </button>
      </p>

      <KeyboardShortcutsDialog open={isOpen} onOpenChange={setIsOpen} />
    </>
  );
}
