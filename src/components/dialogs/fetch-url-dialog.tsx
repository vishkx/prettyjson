"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, Globe, Loader2 } from "lucide-react";
import { useState } from "react";

type FetchUrlDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onJsonFetched: (json: string) => void;
};

export function FetchUrlDialog({
  open,
  onOpenChange,
  onJsonFetched,
}: FetchUrlDialogProps) {
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isValidUrl = (urlString: string): boolean => {
    try {
      const urlObj = new URL(urlString);
      return urlObj.protocol === "http:" || urlObj.protocol === "https:";
    } catch {
      return false;
    }
  };

  const handleFetch = async () => {
    if (!url.trim()) {
      setError("Please enter a URL");
      return;
    }

    if (!isValidUrl(url.trim())) {
      setError("Please enter a valid HTTP or HTTPS URL");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(url.trim(), { credentials: "omit", referrerPolicy: "no-referrer" });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const contentType = response.headers.get("content-type") || "";
      const text = await response.text();

      // Try to parse as JSON to validate
      try {
        JSON.parse(text);
        onJsonFetched(text);
        handleClose();
      } catch {
        // If it's not valid JSON, check if content-type suggests JSON
        if (contentType.includes("application/json")) {
          setError("The response is not valid JSON");
        } else {
          // Still pass the text, let the main editor handle validation
          onJsonFetched(text);
          handleClose();
        }
      }
    } catch (err) {
      if (err instanceof TypeError && err.message.includes("fetch")) {
        setError(
          "Failed to fetch. This might be due to CORS restrictions. Try a different URL or use an API that allows cross-origin requests."
        );
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setUrl("");
    setError(null);
    onOpenChange(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !isLoading) {
      e.preventDefault();
      handleFetch();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Globe className="size-5" />
            Fetch JSON from URL
          </DialogTitle>
          <DialogDescription>
            Enter a URL to fetch JSON data from an API endpoint. The response
            will be loaded into the editor.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="url">URL</Label>
            <Input
              id="url"
              type="url"
              placeholder="https://api.example.com/data.json"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setError(null);
              }}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              className="font-mono text-sm"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              <AlertCircle className="size-4 mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="text-xs text-muted-foreground space-y-1">
            <p>
              <strong>Note:</strong> Some APIs may block requests from browsers
              due to CORS policies.
            </p>
            <p>Try these public APIs for testing:</p>
            <ul className="list-disc list-inside ml-2 space-y-0.5">
              <li>
                <Button variant="link" size="sm"
                  type="button"
                  className="h-auto p-0 text-foreground hover:underline"
                  onClick={() =>
                    setUrl("https://jsonplaceholder.typicode.com/users")
                  }
                >
                  JSONPlaceholder Users
                </Button>
              </li>
              <li>
                <Button variant="link" size="sm"
                  type="button"
                  className="h-auto p-0 text-foreground hover:underline"
                  onClick={() =>
                    setUrl("https://api.github.com/repos/facebook/react")
                  }
                >
                  GitHub React Repo
                </Button>
              </li>
              <li>
                <Button variant="link" size="sm"
                  type="button"
                  className="h-auto p-0 text-foreground hover:underline"
                  onClick={() => setUrl("https://dummyjson.com/products/1")}
                >
                  DummyJSON Product
                </Button>
              </li>
            </ul>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={handleClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button onClick={handleFetch} disabled={isLoading || !url.trim()}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Fetching...
              </>
            ) : (
              <>
                <Globe className="mr-2 size-4" />
                Fetch JSON
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
