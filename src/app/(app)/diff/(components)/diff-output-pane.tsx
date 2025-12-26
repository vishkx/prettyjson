"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Differ, Viewer } from "json-diff-kit";
import { TriangleAlert, GitCompare } from "lucide-react";
import { useMemo } from "react";
import "json-diff-kit/dist/viewer.css";

type DiffOutputPaneProps = {
  leftJson: string;
  rightJson: string;
  error: string | null;
  isDark: boolean;
};

export function DiffOutputPane({
  leftJson,
  rightJson,
  error,
  isDark,
}: DiffOutputPaneProps) {
  const diffResult = useMemo(() => {
    if (!leftJson.trim() || !rightJson.trim()) {
      return null;
    }

    try {
      const left = JSON.parse(leftJson);
      const right = JSON.parse(rightJson);

      const differ = new Differ({
        detectCircular: true,
        maxDepth: Infinity,
        showModifications: true,
        arrayDiffMethod: "lcs",
      });

      return differ.diff(left, right);
    } catch {
      return null;
    }
  }, [leftJson, rightJson]);

  const isEmpty = !leftJson.trim() && !rightJson.trim();
  const isPartial =
    (!leftJson.trim() && rightJson.trim()) ||
    (leftJson.trim() && !rightJson.trim());

  if (error) {
    return (
      <div className="h-full flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            Diff Result
          </span>
        </div>
        <div className="flex-1 rounded-md border border-destructive/50 bg-destructive/5 p-4">
          <Alert variant="destructive">
            <TriangleAlert className="h-4 w-4" />
            <AlertTitle>Invalid JSON</AlertTitle>
            <AlertDescription className="text-sm">{error}</AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="h-full flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            Diff Result
          </span>
        </div>
        <div className="flex-1 rounded-md border border-dashed border-muted-foreground/30 bg-muted/30 flex items-center justify-center">
          <div className="text-center text-muted-foreground p-4">
            <GitCompare className="mx-auto size-12 opacity-60" />
            <p className="mt-3 text-sm font-medium">
              Enter JSON in both editors to compare
            </p>
            <p className="mt-1 text-xs">
              Differences will be highlighted automatically
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (isPartial) {
    return (
      <div className="h-full flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            Diff Result
          </span>
        </div>
        <div className="flex-1 rounded-md border border-dashed border-muted-foreground/30 bg-muted/30 flex items-center justify-center">
          <div className="text-center text-muted-foreground p-4">
            <GitCompare className="mx-auto size-10 opacity-60" />
            <p className="mt-3 text-sm font-medium">
              {!leftJson.trim()
                ? "Enter JSON in the left editor"
                : "Enter JSON in the right editor"}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!diffResult) {
    return (
      <div className="h-full flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            Diff Result
          </span>
        </div>
        <div className="flex-1 rounded-md border border-destructive/50 bg-destructive/5 p-4">
          <Alert variant="destructive">
            <TriangleAlert className="h-4 w-4" />
            <AlertTitle>Parse Error</AlertTitle>
            <AlertDescription className="text-sm">
              Could not parse one or both JSON inputs
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          Diff Result
        </span>
      </div>
      <div
        className={`flex-1 rounded-md border border-muted overflow-auto ${
          isDark ? "json-diff-dark" : ""
        }`}
      >
        <Viewer
          diff={diffResult}
          indent={2}
          lineNumbers={true}
          highlightInlineDiff={true}
          inlineDiffOptions={{
            mode: "word",
            wordSeparator: " ",
          }}
        />
      </div>
    </div>
  );
}
