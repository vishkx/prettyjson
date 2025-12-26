"use client";

import { useEffect, useState, useRef } from "react";
import { getSharedJson } from "@/services/share-service";
import { useQueryState, parseAsString } from "nuqs";
import { toast } from "sonner";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";

interface SharedJsonLoaderProps {
  onLoadJson: (jsonData: string) => void;
}

export function SharedJsonLoader({ onLoadJson }: SharedJsonLoaderProps) {
  const [shareId] = useQueryState("id", parseAsString);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Track which share ID we've already loaded to prevent duplicate fetches
  const loadedShareIdRef = useRef<string | null>(null);

  useEffect(() => {
    // Skip if no share ID or we've already loaded this ID
    if (!shareId || loadedShareIdRef.current === shareId) return;

    // Mark this share ID as loading immediately to prevent double fetches in Strict Mode
    loadedShareIdRef.current = shareId;

    const loadSharedJson = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const sharedData = await getSharedJson(shareId);

        if (!sharedData) {
          setError("Shared JSON not found or has expired");
          // Reset the ref so user can retry
          loadedShareIdRef.current = null;
          return;
        }

        onLoadJson(sharedData.json_data);
        toast.success(`Loaded shared JSON: ${sharedData.title || "Untitled"}`);

        // Keep the share ID in the URL so users can:
        // 1. See that they're viewing shared content
        // 2. Share the same link with others
        // 3. Refresh without losing context
      } catch (err) {
        console.error("Failed to load shared JSON:", err);
        setError("Failed to load shared JSON. Please try again.");
        // Reset the ref so user can retry
        loadedShareIdRef.current = null;
      } finally {
        setIsLoading(false);
      }
    };

    loadSharedJson();
  }, [shareId, onLoadJson]);

  if (!shareId) return null;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-8 space-y-4">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-5 w-5 rounded-full border-2 border-primary border-t-transparent animate-spin" />
            </div>
          </div>
          <div className="space-y-2">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-3 w-32" />
          </div>
        </div>
        <p className="text-sm text-muted-foreground animate-pulse">
          Loading shared JSON...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  return null;
}
