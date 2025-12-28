"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu, Compass } from "lucide-react";
import { ThemeColorToggle } from "@/components/custom/theme-color-toggle";
import { AnimatedThemeToggler } from "@/components/custom/animated-theme-toggler";
import { useTour } from "@/hooks/use-tour";
import { useState } from "react";

export function MobileNav({ githubLink }: { githubLink: React.ReactNode }) {
  const { startTour } = useTour();
  const [open, setOpen] = useState(false);

  const handleStartTour = () => {
    setOpen(false); // Close the sheet first
    setTimeout(() => startTour(), 300); // Small delay to ensure sheet is closed
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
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
            <span className="text-sm font-medium">Guided Tour</span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleStartTour}
              className="gap-2"
            >
              <Compass className="size-4" />
              <span>Start Tour</span>
            </Button>
          </div>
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
            {githubLink}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
