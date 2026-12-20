"use client";

import { cn } from "@/lib/utils";
import { GitCompare } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLinks() {
  const pathname = usePathname();

  return (
    <nav aria-label="Pages" className="flex items-center gap-1 sm:gap-2">
      <Link
        href="/"
        className={cn(
          "text-xs sm:text-sm transition-colors px-2 py-1 rounded-md",
          pathname === "/"
            ? "text-foreground bg-muted/80 font-medium"
            : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
        )}
      >
        Format
      </Link>
      <Link
        href="/diff"
        className={cn(
          "flex items-center gap-1 text-xs sm:text-sm transition-colors px-2 py-1 rounded-md",
          pathname === "/diff"
            ? "text-foreground bg-muted/80 font-medium"
            : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
        )}
      >
        <GitCompare className="size-3" />
        <span>Diff</span>
      </Link>
    </nav>
  );
}
