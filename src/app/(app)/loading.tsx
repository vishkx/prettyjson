import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-3 sm:px-6 lg:px-8 xl:px-12 py-6 sm:py-10">
      <div className="text-center mb-6 sm:mb-8">
        <div className="flex items-center justify-center gap-2 sm:gap-3 mb-3 sm:mb-4">
          <Skeleton className="size-6 sm:size-8 rounded" />
          <Skeleton className="h-8 sm:h-10 w-64 sm:w-80" />
        </div>
        <div className="flex flex-col items-center gap-2 mb-4">
          <Skeleton className="h-4 w-full max-w-lg" />
          <Skeleton className="h-4 w-3/4 max-w-md" />
        </div>

        <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
          <div className="flex items-center gap-2">
            <Skeleton className="size-3 rounded-full" />
            <Skeleton className="h-3 w-16" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="size-3 rounded-full" />
            <Skeleton className="h-3 w-24" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="size-3 rounded-full" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
      </div>

      <div className="hidden lg:grid lg:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-20" />
            <div className="flex gap-1">
              <Skeleton className="h-8 w-8 rounded" />
              <Skeleton className="h-8 w-8 rounded" />
            </div>
          </div>
          <div className="h-[70vh] rounded-md border border-muted bg-muted/30 p-4">
            <div className="flex gap-4 h-full">
              <div className="flex flex-col gap-2">
                {Array.from({ length: 15 }).map((_, i) => (
                  <Skeleton key={i} className="h-4 w-6" />
                ))}
              </div>
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-4 w-3/4 ml-4" />
                <Skeleton className="h-4 w-1/2 ml-4" />
                <Skeleton className="h-4 w-2/3 ml-8" />
                <Skeleton className="h-4 w-1/3 ml-8" />
                <Skeleton className="h-4 w-3/5 ml-8" />
                <Skeleton className="h-4 w-1/4 ml-4" />
                <Skeleton className="h-4 w-2/5 ml-4" />
                <Skeleton className="h-4 w-1/2 ml-4" />
                <Skeleton className="h-4 w-1/3 ml-4" />
                <Skeleton className="h-4 w-1/6" />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-4 rounded" />
              <Skeleton className="h-4 w-10" />
            </div>
            <div className="flex gap-1">
              <Skeleton className="h-8 w-8 rounded" />
              <Skeleton className="h-8 w-8 rounded" />
              <Skeleton className="h-8 w-8 rounded" />
              <Skeleton className="h-8 w-8 rounded" />
            </div>
          </div>
          <div className="h-[70vh] rounded-md border border-muted p-4">
            <div className="flex flex-col items-center justify-center h-full gap-3">
              <Skeleton className="size-12 rounded" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-48" />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:hidden">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-20" />
            <div className="flex gap-1">
              <Skeleton className="h-8 w-8 rounded" />
              <Skeleton className="h-8 w-8 rounded" />
            </div>
          </div>
          <div className="h-[60vh] rounded-md border border-muted bg-muted/30 p-4">
            <div className="flex gap-4 h-full">
              <div className="flex flex-col gap-2">
                {Array.from({ length: 10 }).map((_, i) => (
                  <Skeleton key={i} className="h-4 w-6" />
                ))}
              </div>
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-4 w-3/4 ml-4" />
                <Skeleton className="h-4 w-1/2 ml-4" />
                <Skeleton className="h-4 w-2/3 ml-8" />
                <Skeleton className="h-4 w-1/3 ml-8" />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-4 rounded" />
              <Skeleton className="h-4 w-10" />
            </div>
            <div className="flex gap-1">
              <Skeleton className="h-8 w-8 rounded" />
              <Skeleton className="h-8 w-8 rounded" />
              <Skeleton className="h-8 w-8 rounded" />
            </div>
          </div>
          <div className="h-[60vh] rounded-md border border-muted p-4">
            <div className="flex flex-col items-center justify-center h-full gap-3">
              <Skeleton className="size-12 rounded" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-48" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
