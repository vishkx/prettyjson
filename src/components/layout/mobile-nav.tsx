"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { GitHubLink } from "@/components/custom/github-link";
import { ThemeColorToggle } from "@/components/custom/theme-color-toggle";
import { AnimatedThemeToggler } from "@/components/custom/animated-theme-toggler";
import { Separator } from "@/components/ui/separator";

export function MobileNav() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden shrink-0">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle Menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[300px] sm:w-[400px]">
        <SheetHeader>
          <SheetTitle className="text-left">Menu</SheetTitle>
        </SheetHeader>
        <div className="flex flex-col gap-6 px-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Appearance</span>
            <AnimatedThemeToggler />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Theme Color</span>
            <div className="w-[140px]">
              <ThemeColorToggle />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Source Code</span>
            <GitHubLink />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
