"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  ArrowDownAZ,
  ChevronDownSquare,
  ChevronUpSquare,
  Hash,
  Palette,
  RotateCcw,
  Type,
  Zap,
} from "lucide-react";

type JsonViewOptionsContentProps = {
  // State values
  sortKeys: boolean;
  setSortKeys: (value: boolean) => void;
  showDataTypes: boolean;
  setShowDataTypes: (value: boolean) => void;
  showObjectSize: boolean;
  setShowObjectSize: (value: boolean) => void;
  highlightUpdates: boolean;
  setHighlightUpdates: (value: boolean) => void;
  collapsedLevel: number;
  setCollapsedLevel: (value: number) => void;
  textLength: number;
  setTextLength: (value: number) => void;
  fontSize: number;
  setFontSize: (value: number) => void;
  // Helpers
  hasOutput: boolean;
  defaultCollapsedLevel: number;
  applyPreset: (preset: "compact" | "detailed" | "large") => void;
  // Optional ID prefix for unique form IDs
  idPrefix?: string;
};

export function JsonViewOptionsContent({
  sortKeys,
  setSortKeys,
  showDataTypes,
  setShowDataTypes,
  showObjectSize,
  setShowObjectSize,
  highlightUpdates,
  setHighlightUpdates,
  collapsedLevel,
  setCollapsedLevel,
  textLength,
  setTextLength,
  fontSize,
  setFontSize,
  hasOutput,
  defaultCollapsedLevel,
  applyPreset,
  idPrefix = "",
}: JsonViewOptionsContentProps) {
  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      <div className="space-y-2">
        <Label className="text-xs font-medium text-muted-foreground">
          TREE VIEW
        </Label>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCollapsedLevel(Number.MAX_SAFE_INTEGER)}
            className="h-7 px-2 text-xs flex-1"
            disabled={!hasOutput}
          >
            <ChevronUpSquare className="size-3 mr-1" />
            Expand all
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCollapsedLevel(0)}
            className="h-7 px-2 text-xs flex-1"
            disabled={!hasOutput}
          >
            <ChevronDownSquare className="size-3 mr-1" />
            Collapse all
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCollapsedLevel(defaultCollapsedLevel)}
            className="h-7 px-2 text-xs flex-1"
            disabled={!hasOutput}
          >
            <RotateCcw className="size-3 mr-1" />
            Default
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-xs font-medium text-muted-foreground">
          PRESETS
        </Label>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => applyPreset("compact")}
            className="h-7 px-2 text-xs flex-1"
          >
            <Zap className="size-3 mr-1" />
            Compact
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => applyPreset("detailed")}
            className="h-7 px-2 text-xs flex-1"
          >
            <Type className="size-3 mr-1" />
            Detailed
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => applyPreset("large")}
            className="h-7 px-2 text-xs flex-1"
          >
            <Palette className="size-3 mr-1" />
            Large
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="space-y-3">
          <Label className="text-xs font-medium text-muted-foreground">
            DISPLAY
          </Label>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ArrowDownAZ className="size-4" />
              <Label htmlFor={`${idPrefix}sort-keys`} className="text-sm">
                Sort Keys A-Z
              </Label>
            </div>
            <Switch
              id={`${idPrefix}sort-keys`}
              checked={sortKeys}
              onCheckedChange={setSortKeys}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Type className="size-4" />
              <Label htmlFor={`${idPrefix}data-types`} className="text-sm">
                Show Data Types
              </Label>
            </div>
            <Switch
              id={`${idPrefix}data-types`}
              checked={showDataTypes}
              onCheckedChange={setShowDataTypes}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Hash className="size-4" />
              <Label htmlFor={`${idPrefix}object-size`} className="text-sm">
                Show Object Size
              </Label>
            </div>
            <Switch
              id={`${idPrefix}object-size`}
              checked={showObjectSize}
              onCheckedChange={setShowObjectSize}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="size-4" />
              <Label
                htmlFor={`${idPrefix}highlight-updates`}
                className="text-sm"
              >
                Highlight Updates
              </Label>
            </div>
            <Switch
              id={`${idPrefix}highlight-updates`}
              checked={highlightUpdates}
              onCheckedChange={setHighlightUpdates}
            />
          </div>
        </div>

        <div className="space-y-3">
          <Label className="text-xs font-medium text-muted-foreground">
            LAYOUT
          </Label>
          <div className="space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm">Collapse Level</Label>
                <span className="text-xs font-mono bg-muted px-2 py-1 rounded">
                  {collapsedLevel}
                </span>
              </div>
              <Slider
                value={[collapsedLevel]}
                onValueChange={(value) => setCollapsedLevel(value[0])}
                max={5}
                min={0}
                step={1}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm">Text Length</Label>
                <span className="text-xs font-mono bg-muted px-2 py-1 rounded">
                  {textLength}
                </span>
              </div>
              <Slider
                value={[textLength]}
                onValueChange={(value) => setTextLength(value[0])}
                max={300}
                min={50}
                step={10}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm">Font Size</Label>
                <span className="text-xs font-mono bg-muted px-2 py-1 rounded">
                  {fontSize}px
                </span>
              </div>
              <Slider
                value={[fontSize]}
                onValueChange={(value) => setFontSize(value[0])}
                max={20}
                min={10}
                step={1}
                className="w-full"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
