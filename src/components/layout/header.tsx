import { AnimatedThemeToggler } from "@/components/custom/animated-theme-toggler";
import { GitHubLink } from "@/components/custom/github-link";
import { ThemeColorToggle } from "@/components/custom/theme-color-toggle";
import { TourButton } from "@/components/custom/tour-button";
import { siteConfig } from "@/lib/config";
import { Braces } from "lucide-react";
import Link from "next/link";
import { MobileNav } from "./mobile-nav";
import { NavLinks } from "./nav-links";

export function Header() {
  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-sm border-b border-border/50">
      <div className="mx-auto max-w-7xl flex items-center justify-between px-3 sm:px-6 lg:px-8 xl:px-12 py-3">
        <div className="flex items-center gap-2">
          <MobileNav githubLink={<GitHubLink />} />
          <Link
            href="/"
            className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
          >
            <Braces className="size-3 sm:size-4 text-primary" />
            <span className="text-sm font-semibold tracking-wide">
              {siteConfig.name}
            </span>
          </Link>
          <div className="hidden md:flex md:ml-4">
            <NavLinks />
          </div>
        </div>
        <nav aria-label="Site tools" className="flex items-center gap-2 sm:gap-4">
          <div className="md:hidden">
            <NavLinks />
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <TourButton />
            <div className="hidden md:flex items-center gap-1 sm:gap-2">
              <GitHubLink />
              <ThemeColorToggle />
              <AnimatedThemeToggler />
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
