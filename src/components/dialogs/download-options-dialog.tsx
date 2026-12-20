"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { DownloadFormat } from "@/stores";
import { Download, FileText } from "lucide-react";
import { useState } from "react";

interface DownloadOptionsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDownload: (format: DownloadFormat, filename: string) => void;
  currentFormat: DownloadFormat;
  currentFilename: string;
}

// JSON variant options for the dropdown
const jsonVariants = [
  {
    value: "pretty" as const,
    label: "Pretty JSON",
    shortLabel: "Pretty",
    description: "Formatted with indentation",
    extension: ".json",
  },
  {
    value: "minified" as const,
    label: "Minified JSON",
    shortLabel: "Minified",
    description: "Compressed without spaces",
    extension: ".json",
  },
  {
    value: "json" as const,
    label: "Standard JSON",
    shortLabel: "Standard",
    description: "Standard JSON format",
    extension: ".json",
  },
  {
    value: "json5" as const,
    label: "JSON5",
    shortLabel: "JSON5",
    description: "JSON5-compatible numeric literals",
    extension: ".json5",
  },
];

// Conversion format options
const conversionFormatOptions = [
  {
    value: "yaml" as const,
    label: "YAML",
    description: "Human-readable data serialization",
    extension: ".yaml",
  },
  {
    value: "csv" as const,
    label: "CSV",
    description: "Comma-separated values (arrays only)",
    extension: ".csv",
  },
  {
    value: "typescript" as const,
    label: "TypeScript",
    description: "TypeScript interface definitions",
    extension: ".ts",
  },
];

// Check if format is a JSON variant
const isJsonFormat = (format: DownloadFormat): boolean => {
  return jsonVariants.some((v) => v.value === format);
};

export function DownloadOptionsDialog({
  open,
  onOpenChange,
  onDownload,
  currentFormat,
  currentFilename,
}: DownloadOptionsDialogProps) {
  // Determine initial format category
  const initialIsJson = isJsonFormat(currentFormat);
  const [formatCategory, setFormatCategory] = useState<"json" | DownloadFormat>(
    initialIsJson ? "json" : currentFormat
  );
  const [jsonVariant, setJsonVariant] = useState<DownloadFormat>(
    initialIsJson ? currentFormat : "pretty"
  );
  const [filename, setFilename] = useState(currentFilename);

  // Get the actual format to use
  const actualFormat = formatCategory === "json" ? jsonVariant : formatCategory;

  // Find selected JSON variant details
  const selectedJsonVariant = jsonVariants.find(
    (opt) => opt.value === jsonVariant
  );

  // Find selected format details for extension display
  const allFormats = [...jsonVariants, ...conversionFormatOptions];
  const selectedFormat = allFormats.find((opt) => opt.value === actualFormat);

  const handleDownload = () => {
    onDownload(actualFormat, filename);
    onOpenChange(false);
  };

  const handleFilenameChange = (value: string) => {
    // Remove common extensions if user tries to add one
    const cleanFilename = value.replace(/\.(json|json5|yaml|csv|ts)$/i, "");
    setFilename(cleanFilename);
  };

  const handleCategoryChange = (value: string) => {
    if (value === "json") {
      setFormatCategory("json");
    } else {
      setFormatCategory(value as DownloadFormat);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="size-5" />
            Download Options
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 p-4">
          <div className="space-y-2">
            <Label htmlFor="format">Format</Label>
            <RadioGroup
              value={formatCategory === "json" ? "json" : formatCategory}
              onValueChange={handleCategoryChange}
              className="grid gap-2"
            >
              {/* JSON format with variant dropdown */}
              <Label
                htmlFor="format-json"
                className="flex items-start justify-between gap-4 rounded-md border p-3 cursor-pointer hover:bg-accent/30"
              >
                <div className="flex items-start gap-3">
                  <RadioGroupItem id="format-json" value="json" />
                  <div className="flex flex-col">
                    <span className="font-medium leading-none">
                      {selectedJsonVariant?.label}
                    </span>
                    <span className="text-xs text-muted-foreground mt-1">
                      {selectedJsonVariant?.description}
                    </span>
                  </div>
                </div>
                <Select
                  value={jsonVariant}
                  onValueChange={(value) => {
                    setJsonVariant(value as DownloadFormat);
                    setFormatCategory("json");
                  }}
                >
                  <SelectTrigger className="w-[110px] h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {jsonVariants.map((variant) => (
                      <SelectItem
                        key={variant.value}
                        value={variant.value}
                        className="text-xs"
                      >
                        {variant.shortLabel}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Label>

              {/* Separator for conversion formats */}
              <div className="flex items-center gap-2 py-2">
                <div className="flex-1 h-px bg-border" />
                <span className="text-xs text-muted-foreground">
                  Convert to
                </span>
                <div className="flex-1 h-px bg-border" />
              </div>

              {/* Conversion format options */}
              {conversionFormatOptions.map((option) => (
                <Label
                  key={option.value}
                  htmlFor={`format-${option.value}`}
                  className="flex items-start justify-between gap-4 rounded-md border p-3 cursor-pointer hover:bg-accent/30"
                >
                  <div className="flex items-start gap-3">
                    <RadioGroupItem
                      id={`format-${option.value}`}
                      value={option.value}
                    />
                    <div className="flex flex-col">
                      <span className="font-medium leading-none">
                        {option.label}
                      </span>
                      <span className="text-xs text-muted-foreground mt-1">
                        {option.description}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded border bg-muted text-muted-foreground font-mono">
                    {option.extension}
                  </span>
                </Label>
              ))}
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label htmlFor="filename">Filename</Label>
            <div className="flex items-center gap-2">
              <Input
                id="filename"
                value={filename}
                onChange={(e) => handleFilenameChange(e.target.value)}
                placeholder="Enter filename"
                className="flex-1"
              />
              <div className="flex items-center gap-1 px-3 py-2 text-sm text-muted-foreground bg-muted rounded-md">
                <FileText className="size-4" />
                <span>{selectedFormat?.extension}</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              File will be saved as:{" "}
              <span className="font-mono">
                {filename}
                {selectedFormat?.extension}
              </span>
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleDownload} disabled={!filename.trim()}>
            <Download className="size-4" />
            Download
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
