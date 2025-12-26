import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import { useEffect, useRef } from "react";

const TOUR_KEY = "prettyjson-tour-completed";

export function useTour() {
  const driverObj = useRef<ReturnType<typeof driver>>(null);

  useEffect(() => {
    driverObj.current = driver({
      showProgress: true,
      animate: true,
      allowClose: true,
      nextBtnText: "Next",
      prevBtnText: "Previous",
      doneBtnText: "Done",
      steps: [
        {
          element: "#tour-editor-pane",
          popover: {
            title: "Input JSON",
            description: "Paste your raw JSON here, or drag and drop a file.",
            side: "right",
            align: "start",
          },
        },
        {
          element: "#tour-editor-actions",
          popover: {
            title: "Editor Tools",
            description:
              "Use these tools to copy, expand, format, or clear your input.",
            side: "bottom",
            align: "end",
          },
        },
        {
          element: "#tour-output-pane",
          popover: {
            title: "Formatted Output",
            description:
              "See your beautifully formatted JSON here. It supports syntax highlighting and tree view.",
            side: "left",
            align: "start",
          },
        },
        {
          element: "#tour-output-settings",
          popover: {
            title: "View Options",
            description:
              "Customize the output view: Tree/Text mode, font size, indentation, and more.",
            side: "bottom",
            align: "end",
          },
        },
        {
          element: "#tour-output-actions",
          popover: {
            title: "Share & Export",
            description:
              "Copy to clipboard, download as a file, or create a shareable link.",
            side: "bottom",
            align: "end",
          },
        },
      ],
      onDestroyed: () => {
        localStorage.setItem(TOUR_KEY, "true");
      },
    });
  }, []);

  const startTour = () => {
    driverObj.current?.drive();
  };

  const startTourIfFirstTime = () => {
    const isCompleted = localStorage.getItem(TOUR_KEY);
    if (!isCompleted) {
      // Small delay to ensure DOM is ready
      setTimeout(() => {
        driverObj.current?.drive();
      }, 1000);
    }
  };

  return { startTour, startTourIfFirstTime };
}
