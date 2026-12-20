"use client";

import { Kbd } from "@/components/ui/kbd";
import { Button } from "@/components/ui/button";
import { Keyboard } from "lucide-react";
import {
  KeyboardShortcutsDialog,
  useKeyboardShortcutsDialog,
} from "@/components/dialogs/keyboard-shortcuts-dialog";

export function KeyboardShortcutsTrigger() {
  const { isOpen, setIsOpen } = useKeyboardShortcutsDialog();

  return (
    <>
      <p className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground">
        <Keyboard className="size-3" />
        Press{" "}
        <Kbd className="inline-flex items-center justify-center min-w-[18px] h-4 px-1 text-[10px] font-medium font-mono bg-muted/60 border border-border/50 rounded shadow-[0_1px_0_1px_rgba(0,0,0,0.02)] text-muted-foreground">
          ?
        </Kbd>{" "}
        for{" "}
        <Button variant="link" size="sm"
          onClick={() => setIsOpen(true)}
          className="px-0 text-inherit underline underline-offset-2 hover:text-foreground transition-colors cursor-pointer"
        >
          shortcuts
        </Button>
      </p>

      <KeyboardShortcutsDialog open={isOpen} onOpenChange={setIsOpen} />
    </>
  );
}
