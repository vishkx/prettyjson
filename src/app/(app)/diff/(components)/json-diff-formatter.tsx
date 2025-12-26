"use client";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { getSampleJsonString } from "@/lib/utils";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useState } from "react";
import { DiffEditorPane } from "./diff-editor-pane";
import { DiffOutputPane } from "./diff-output-pane";

// Sample JSON objects for comparison demo
const SAMPLE_LEFT = {
  name: "John Doe",
  age: 30,
  email: "john@example.com",
  address: {
    city: "New York",
    country: "USA",
  },
  hobbies: ["reading", "gaming", "coding"],
  active: true,
};

const SAMPLE_RIGHT = {
  name: "John Smith",
  age: 31,
  email: "john.smith@example.com",
  address: {
    city: "Los Angeles",
    country: "USA",
    zip: "90001",
  },
  hobbies: ["reading", "music", "coding", "traveling"],
  active: false,
  verified: true,
};

export function JsonDiffFormatter() {
  const { resolvedTheme } = useTheme();
  const [leftInput, setLeftInput] = useState("");
  const [rightInput, setRightInput] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Validate JSON inputs
  useEffect(() => {
    if (!leftInput.trim() && !rightInput.trim()) {
      setError(null);
      return;
    }

    const errors: string[] = [];

    if (leftInput.trim()) {
      try {
        JSON.parse(leftInput);
      } catch (e) {
        errors.push(
          `Left JSON: ${e instanceof Error ? e.message : "Invalid JSON"}`
        );
      }
    }

    if (rightInput.trim()) {
      try {
        JSON.parse(rightInput);
      } catch (e) {
        errors.push(
          `Right JSON: ${e instanceof Error ? e.message : "Invalid JSON"}`
        );
      }
    }

    setError(errors.length > 0 ? errors.join("\n") : null);
  }, [leftInput, rightInput]);

  const pasteLeftExample = useCallback(() => {
    setLeftInput(JSON.stringify(SAMPLE_LEFT, null, 2));
  }, []);

  const pasteRightExample = useCallback(() => {
    setRightInput(JSON.stringify(SAMPLE_RIGHT, null, 2));
  }, []);

  return (
    <>
      {/* Desktop Layout */}
      <div className="hidden lg:flex flex-col gap-4">
        <ResizablePanelGroup direction="horizontal" className="gap-4">
          <ResizablePanel defaultSize={50} minSize={30}>
            <DiffEditorPane
              label="Left JSON (Original)"
              input={leftInput}
              onInputChange={setLeftInput}
              onPasteExample={pasteLeftExample}
            />
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={50} minSize={30}>
            <DiffEditorPane
              label="Right JSON (Modified)"
              input={rightInput}
              onInputChange={setRightInput}
              onPasteExample={pasteRightExample}
            />
          </ResizablePanel>
        </ResizablePanelGroup>

        <div className="h-[70vh]">
          <DiffOutputPane
            leftJson={leftInput}
            rightJson={rightInput}
            error={error}
            isDark={resolvedTheme === "dark"}
          />
        </div>
      </div>

      {/* Mobile Layout */}
      <div className="flex flex-col gap-4 lg:hidden">
        <DiffEditorPane
          label="Left JSON (Original)"
          input={leftInput}
          onInputChange={setLeftInput}
          onPasteExample={pasteLeftExample}
        />
        <DiffEditorPane
          label="Right JSON (Modified)"
          input={rightInput}
          onInputChange={setRightInput}
          onPasteExample={pasteRightExample}
        />
        <div className="min-h-[60vh]">
          <DiffOutputPane
            leftJson={leftInput}
            rightJson={rightInput}
            error={error}
            isDark={resolvedTheme === "dark"}
          />
        </div>
      </div>
    </>
  );
}
