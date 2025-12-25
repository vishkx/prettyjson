import { AnimatedThemeToggler } from "@/components/custom/animated-theme-toggler";
import { GitHubLink } from "@/components/custom/github-link";
import { ThemeColorToggle } from "@/components/custom/theme-color-toggle";
import { siteConfig } from "@/lib/config";
import { Braces, Heart } from "lucide-react";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const currentYear = new Date().getFullYear();
  return (
    <div
      data-slot="layout"
      className="bg-background relative z-10 flex min-h-svh flex-col"
    >
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-sm border-b border-border/50">
        <div className="mx-auto max-w-7xl flex items-center justify-between px-3 sm:px-6 lg:px-8 xl:px-12 py-3">
          <div className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity">
            <Braces className="size-3 sm:size-4 text-primary" />
            <span className="text-sm font-semibold tracking-wide">
              PrettyJSON
            </span>
          </div>
          <nav className="flex items-center gap-2">
            <GitHubLink />
            <ThemeColorToggle />
            <AnimatedThemeToggler />
          </nav>
        </div>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center">
        {children}
      </main>
      <footer className="border-t border-border/50 py-3">
        <p className="text-center text-sm text-muted-foreground">
          © {currentYear} PrettyJSON. Built with{" "}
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
      </footer>
    </div>
  );
}
