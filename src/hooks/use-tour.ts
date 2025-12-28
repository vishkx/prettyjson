import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import { useCallback, useEffect, useRef } from "react";

const TOUR_KEY = "prettyjson-tour-completed";

/**
 * Helper to check if an element is visible (not hidden via CSS).
 */
function isElementVisible(el: Element | null): boolean {
  if (!el) return false;
  const style = window.getComputedStyle(el);
  return (
    style.display !== "none" &&
    style.visibility !== "hidden" &&
    style.opacity !== "0"
  );
}

/**
 * Find the first visible element matching the selector.
 * This is needed because desktop and mobile layouts duplicate elements with same IDs.
 */
function findVisibleElement(selector: string): Element | null {
  const elements = document.querySelectorAll(selector);
  for (const el of elements) {
    // Check if this element and all its parents are visible
    let current: Element | null = el;
    let isVisible = true;
    while (current) {
      if (!isElementVisible(current)) {
        isVisible = false;
        break;
      }
      current = current.parentElement;
    }
    if (isVisible) return el;
  }
  return null;
}

/**
 * Check if we're on a mobile viewport (below lg breakpoint).
 */
function isMobileViewport(): boolean {
  return window.innerWidth < 1024; // lg breakpoint in Tailwind
}

export function useTour() {
  const driverObj = useRef<ReturnType<typeof driver>>(null);

  const createDriver = useCallback(() => {
    const isMobile = isMobileViewport();

    // Define step configurations with mobile-aware positioning
    const stepConfigs = [
      {
        selector: "#tour-editor-pane",
        title: "Input JSON",
        description: "Paste your raw JSON here, or drag and drop a file.",
        side: isMobile ? "bottom" : "right",
        align: "start",
      },
      {
        selector: "#tour-editor-actions",
        title: "Editor Tools",
        description:
          "Use these tools to copy, expand, format, or clear your input.",
        side: "bottom",
        align: "end",
      },
      {
        selector: "#tour-output-pane",
        title: "Formatted Output",
        description:
          "See your beautifully formatted JSON here. It supports syntax highlighting and tree view.",
        side: isMobile ? "top" : "left",
        align: "start",
      },
      {
        selector: "#tour-output-settings",
        title: "View Options",
        description:
          "Customize the output view: Tree/Text mode, font size, indentation, and more.",
        side: "bottom",
        align: "end",
      },
      {
        selector: "#tour-output-actions",
        title: "Share & Export",
        description:
          "Copy to clipboard, download as a file, or create a shareable link.",
        side: "bottom",
        align: "end",
      },
    ] as const;

    // Build steps with actual visible elements (not just selectors)
    // This ensures driver.js targets the correct element on mobile
    const steps = stepConfigs.map((config) => {
      // Find the visible element for this selector
      const visibleEl = findVisibleElement(config.selector);
      return {
        // Pass the actual Element if found, otherwise fall back to selector
        element: visibleEl || config.selector,
        popover: {
          title: config.title,
          description: config.description,
          side: config.side as "top" | "bottom" | "left" | "right",
          align: config.align as "start" | "center" | "end",
        },
      };
    });

    return driver({
      showProgress: true,
      animate: true,
      allowClose: true,
      nextBtnText: "Next",
      prevBtnText: "Previous",
      doneBtnText: "Done",
      steps,
      onDestroyed: () => {
        localStorage.setItem(TOUR_KEY, "true");
      },
    });
  }, []);

  useEffect(() => {
    driverObj.current = createDriver();

    // Recreate driver on resize to handle orientation changes
    const handleResize = () => {
      if (driverObj.current) {
        driverObj.current.destroy();
        driverObj.current = createDriver();
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [createDriver]);

  const startTour = useCallback(() => {
    // Recreate driver to get fresh mobile detection
    driverObj.current = createDriver();
    driverObj.current?.drive();
  }, [createDriver]);

  const startTourIfFirstTime = useCallback(() => {
    const isCompleted = localStorage.getItem(TOUR_KEY);
    if (!isCompleted) {
      // Small delay to ensure DOM is ready
      setTimeout(() => {
        // Recreate driver to get fresh mobile detection
        driverObj.current = createDriver();
        driverObj.current?.drive();
      }, 1000);
    }
  }, [createDriver]);

  return { startTour, startTourIfFirstTime };
}
