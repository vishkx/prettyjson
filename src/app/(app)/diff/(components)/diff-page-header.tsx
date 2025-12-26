import { GitCompare, Minus, Plus, ArrowRightLeft } from "lucide-react";

export function DiffPageHeader() {
  return (
    <div className="text-center mb-6 sm:mb-8">
      <div className="flex items-center justify-center gap-2 sm:gap-3 mb-3 sm:mb-4">
        <GitCompare className="size-6 sm:size-8 text-primary" />
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
          JSON Diff & Compare
        </h1>
      </div>
      <p className="mx-auto max-w-2xl lg:max-w-3xl xl:max-w-4xl text-sm sm:text-base text-muted-foreground px-4 sm:px-0 mb-4">
        Compare two JSON objects side-by-side and visualize their differences
        with color-coded highlights.
      </p>

      <div className="flex flex-wrap justify-center gap-4 sm:gap-6 text-xs sm:text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <ArrowRightLeft className="size-3" />
          <span>Side-by-side</span>
        </div>
        <div className="flex items-center gap-2">
          <Plus className="size-3 text-green-500" />
          <span>Additions</span>
        </div>
        <div className="flex items-center gap-2">
          <Minus className="size-3 text-red-500" />
          <span>Deletions</span>
        </div>
      </div>
    </div>
  );
}
