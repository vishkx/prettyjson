"use client";

import { useEffect, useState } from "react";
import { getSharedJson } from "@/services/share-service";
import { useQueryState, parseAsString } from "nuqs";
import { toast } from "sonner";
import { Loader2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface SharedJsonLoaderProps {
  onLoadJson: (jsonData: string) => void;
}

export function SharedJsonLoader({ onLoadJson }: SharedJsonLoaderProps) {
  const [shareId, setShareId] = useQueryState("id", parseAsString);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!shareId) return;

    const loadSharedJson = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const sharedData = await getSharedJson(shareId);

        if (!sharedData) {
          setError("Shared JSON not found or has expired");
          return;
        }

        onLoadJson(sharedData.json_data);
        toast.success(`Loaded shared JSON: ${sharedData.title || "Untitled"}`);

        // Clear the share ID from URL after successful load
        setShareId(null);
      } catch (err) {
        console.error("Failed to load shared JSON:", err);
        setError("Failed to load shared JSON. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    loadSharedJson();
  }, [shareId, onLoadJson, setShareId]);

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
