"use client";

import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Differ } from "json-diff-kit";
import {
  TriangleAlert,
  GitCompare,
  Minus,
  Plus,
  Copy,
  Check,
} from "lucide-react";
import { useMemo, useState } from "react";
import { needsExact,readJson,writeJson } from "@/lib/exact-json";
import { diffArrays,diffWords } from "diff";
import { cn } from "@/lib/utils";

type DiffOutputPaneProps = {
  leftJson: string;
  rightJson: string;
  error: string | null;
  isDark: boolean;
};

type DiffLine = {
  level: number;
  type: "equal" | "modify" | "add" | "remove";
  text: string;
  lineNumber?: number;
  comma?: boolean;
};

type ProcessedLine = {
  line: DiffLine;
  index: number;
  isStartOfBlock: boolean;
  isEndOfBlock: boolean;
  inlineDiffs?: React.ReactNode;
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

      // Compare exact numeric tokens when the native parser would round them.
      if (needsExact(leftJson) || needsExact(rightJson)) {
        const a=writeJson(readJson(leftJson));
        const b=writeJson(readJson(rightJson));
        if (a!==JSON.stringify(left,null,2) || b!==JSON.stringify(right,null,2)) {
          const rows: [DiffLine[],DiffLine[]]=[[],[]];
          const numbers=[0,0];
          for(const part of diffArrays(a.split("\n"),b.split("\n"))){
            for(const text of part.value){
              for(const side of [0,1]){
                const blank=side===0?part.added:part.removed;
                rows[side].push(blank?{level:0,text:"",type:"equal"}:{
                  level:(text.length-text.trimStart().length)/2,
                  text:text.trimStart(),lineNumber:++numbers[side],
                  type:part.added?"add":part.removed?"remove":"equal"
                });
              }
            }
          }
          return rows;
        }
      }
      const differ = new Differ({
        detectCircular: true,
        maxDepth: Infinity,
        showModifications: true,
        arrayDiffMethod: "lcs",
      });

      return differ.diff(left, right) as [DiffLine[], DiffLine[]];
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
      <CustomSplitDiffViewer
        leftLines={diffResult[0]}
        rightLines={diffResult[1]}
        isDark={isDark}
      />
    </div>
  );
}

function CustomSplitDiffViewer({
  leftLines,
  rightLines,
  isDark,
}: {
  leftLines: DiffLine[];
  rightLines: DiffLine[];
  isDark: boolean;
}) {
  const [copiedLeft, setCopiedLeft] = useState(false);
  const [copiedRight, setCopiedRight] = useState(false);

  // Statistics
  const removals = leftLines.filter(
    (l) => l.type === "remove" || l.type === "modify"
  ).length;
  const additions = rightLines.filter(
    (l) => l.type === "add" || l.type === "modify"
  ).length;

  const leftCount = leftLines.filter((l) => l.lineNumber !== undefined).length;
  const rightCount = rightLines.filter(
    (l) => l.lineNumber !== undefined
  ).length;

  // Process Lines (Grouping & Inline Diff)
  const processLines = (
    lines: DiffLine[],
    otherLines: DiffLine[],
    side: "left" | "right"
  ): ProcessedLine[] => {
    return lines.map((line, i) => {
      const prevType = lines[i - 1]?.type;
      const nextType = lines[i + 1]?.type;

      const isColored = line.type !== "equal";
      const isBlockStart = isColored && prevType !== line.type;
      const isBlockEnd = isColored && nextType !== line.type;

      let inlineDiffs: React.ReactNode = undefined;

      // Inline diff logic for modified lines
      if (line.type === "modify") {
        const otherLine = otherLines[i];
        if (otherLine && otherLine.type === "modify") {
          const wordChanges = diffWords(
            leftLines[i].text || "",
            rightLines[i].text || ""
          );

          inlineDiffs = (
            <span>
              {wordChanges.map((part, idx) => {
                if (side === "left") {
                  if (part.added) return null;
                  return (
                    <span
                      key={idx}
                      className={cn(
                        part.removed
                          ? "bg-red-200 dark:bg-red-900/50 rounded-[2px] py-[1px]"
                          : ""
                      )}
                    >
                      {part.value}
                    </span>
                  );
                } else {
                  if (part.removed) return null;
                  return (
                    <span
                      key={idx}
                      className={cn(
                        part.added
                          ? "bg-green-200 dark:bg-green-900/50 rounded-[2px] py-[1px]"
                          : ""
                      )}
                    >
                      {part.value}
                    </span>
                  );
                }
              })}
            </span>
          );
        }
      }

      return {
        line,
        index: i,
        isStartOfBlock: isBlockStart,
        isEndOfBlock: isBlockEnd,
        inlineDiffs,
      };
    });
  };

  const processedLeft = processLines(leftLines, rightLines, "left");
  const processedRight = processLines(rightLines, leftLines, "right");

  const copyToClipboard = (
    text: "left" | "right",
    setCopied: (v: boolean) => void
  ) => {
    const lines = text === "left" ? leftLines : rightLines;
    const content = lines
      .filter((l) => l.lineNumber !== undefined)
      .map((l) => l.text + (l.comma ? "," : "")) // Wait, check if text includes comma?
      // Inspection: "text": "\"active\": true", "comma": true.
      // The text field does NOT usually include the comma if 'comma' is a separate prop?
      // Wait, let's look at inspect-diff.txt again.
      // "text": "\"name\": \"John Doe\"", "comma": undefined (if absent).
      // "text": "\"age\": 30", "comma": true.
      // So I need to append comma if it exists!
      // In my code I was doing `{line.comma && ","}` in JSX.
      // So here I must do the same.
      .join("\n");

    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-full bg-background rounded-lg border overflow-hidden shadow-sm relative group">
      <div className="flex-1 overflow-hidden relative">
        <div className="h-full overflow-auto">
          <div className="min-w-[700px] h-full flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between border-b bg-muted/40 p-2 text-xs flex-shrink-0 sticky top-0 z-10">
              <div className="flex items-center gap-4 w-1/2 px-2">
                <div className="flex items-center gap-1.5 text-red-600 dark:text-red-400 font-medium tracking-tight">
                  <div className="size-4 rounded-full bg-red-100 dark:bg-red-950/50 flex items-center justify-center">
                    <Minus className="size-3" />
                  </div>
                  {removals} removals
                </div>
                <div className="flex-1" />
                <div className="flex items-center gap-2 text-muted-foreground">
                  <span>{leftCount} lines</span>
                  <Button variant="ghost" size="sm"
                    onClick={() => copyToClipboard("left", setCopiedLeft)}
                    className="flex items-center gap-1 hover:text-foreground transition-colors group"
                  >
                    {copiedLeft ? (
                      <Check className="size-3 text-green-500" />
                    ) : (
                      <Copy className="size-3 opacity-70 group-hover:opacity-100" />
                    )}
                    <span className={copiedLeft ? "text-green-500" : ""}>
                      {copiedLeft ? "Copied" : "Copy"}
                    </span>
                  </Button>
                </div>
              </div>

              {/* Divider icon */}
              <div className="text-muted-foreground/20 px-1">
                <GitCompare className="size-3" />
              </div>

              <div className="flex items-center gap-4 w-1/2 px-2 justify-end">
                <div className="flex items-center gap-2 text-muted-foreground mr-auto">
                  <Button variant="ghost" size="sm"
                    onClick={() => copyToClipboard("right", setCopiedRight)}
                    className="flex items-center gap-1 hover:text-foreground transition-colors group"
                  >
                    {copiedRight ? (
                      <Check className="size-3 text-green-500" />
                    ) : (
                      <Copy className="size-3 opacity-70 group-hover:opacity-100" />
                    )}
                    <span className={copiedRight ? "text-green-500" : ""}>
                      {copiedRight ? "Copied" : "Copy"}
                    </span>
                  </Button>
                  <span>{rightCount} lines</span>
                </div>
                <div className="flex items-center gap-1.5 text-green-600 dark:text-green-400 font-medium tracking-tight">
                  <div className="size-4 rounded-full bg-green-100 dark:bg-green-950/50 flex items-center justify-center">
                    <Plus className="size-3" />
                  </div>
                  {additions} additions
                </div>
              </div>
            </div>

            {/* Diff Content */}
            <div
              className={cn(
                "flex-1 bg-white dark:bg-[#0d1017] text-[13px] font-mono leading-6",
                isDark ? "dark" : ""
              )}
            >
              <div className="flex min-w-full">
                {/* Left Pane */}
                <div className="w-1/2 border-r border-border/40 py-3">
                  {processedLeft.map((item) => (
                    <DiffRow key={item.index} item={item} side="left" />
                  ))}
                </div>

                {/* Right Pane */}
                <div className="w-1/2 py-3">
                  {processedRight.map((item) => (
                    <DiffRow key={item.index} item={item} side="right" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DiffRow({
  item,
  side,
}: {
  item: ProcessedLine;
  side: "left" | "right";
}) {
  const { line, isStartOfBlock, isEndOfBlock, inlineDiffs } = item;

  // Determine styles
  let bgClass = "";
  const numberClass = "text-muted-foreground/40";

  if (line.type === "remove" || (line.type === "modify" && side === "left")) {
    bgClass = "bg-red-50/80 dark:bg-red-900/20";
  } else if (
    line.type === "add" ||
    (line.type === "modify" && side === "right")
  ) {
    bgClass = "bg-green-50/80 dark:bg-green-900/20";
  }

  const roundedClass = cn(
    isStartOfBlock && "rounded-tl-sm rounded-tr-sm", // Using sm for more subtle roundness on lines
    isEndOfBlock && "rounded-bl-sm rounded-br-sm"
  );

  const isEmptyFiller = line.type === "equal" && line.lineNumber === undefined;

  // Use whitespace-pre to respect indentation
  const indent = line.level * 2;

  return (
    <div className="flex group px-3">
      {/* Line Number */}
      <div
        className={cn(
          "w-6 text-right select-none pr-3 text-[11px] pt-[1px] font-mono",
          numberClass
        )}
      >
        {line.lineNumber}
      </div>

      {/* Content */}
      <div
        className={cn(
          "flex-1 px-3 py-[1px] relative whitespace-pre break-all font-medium",
          bgClass,
          !isEmptyFiller && roundedClass
          // Add tiny vertical margin between blocks? No, keeps text flow.
        )}
      >
        {!isEmptyFiller && (
          <div style={{ paddingLeft: `${indent * 0.5}em` }}>
            <span className={cn(inlineDiffs ? "" : "")}>
              {inlineDiffs ? inlineDiffs : line.text}
            </span>
            {line.comma && <span className="text-muted-foreground">,</span>}
          </div>
        )}
      </div>
    </div>
  );
}
