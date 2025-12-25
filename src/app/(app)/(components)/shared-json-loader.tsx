"use client";

import { useEffect, useState, useRef } from "react";
import { getSharedJson } from "@/services/share-service";
import { useQueryState, parseAsString } from "nuqs";
import { toast } from "sonner";
import { Loader2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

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
      <div className="flex items-center justify-center p-8">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Loading shared JSON...</span>
        </div>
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
