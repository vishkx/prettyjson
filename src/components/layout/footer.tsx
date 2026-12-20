import Link from "next/link";
import { siteConfig } from "@/lib/config";
import { InstallApp } from "./install-app";
import { Heart } from "lucide-react";
import { KeyboardShortcutsTrigger } from "./keyboard-shortcuts-trigger";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border/50 py-3">
      <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-2 px-3 sm:px-6 lg:px-8 xl:px-12">
        <p className="text-center text-sm text-muted-foreground">
          © {currentYear} {siteConfig.name}. Built with{" "}
          <Heart className="inline-block h-3 w-3 fill-red-500 text-red-500" />{" "}
          by{" "}
          <a
            href={siteConfig.authorGithubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium underline underline-offset-4 hover:text-foreground transition-colors"
          >
            {siteConfig.author}
          </a>
        </p>
        <div className="flex items-center gap-4 text-xs">
          <Link href="/privacy" className="underline underline-offset-4">Privacy</Link>
          <InstallApp />
          <KeyboardShortcutsTrigger />
        </div>
      </div>
    </footer>
  );
}
