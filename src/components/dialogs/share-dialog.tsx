"use client";

import { useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Switch } from "../ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { Skeleton } from "../ui/skeleton";
import { useShareStore } from "@/stores";
import { Copy, ExternalLink, Clock, X, Check, Loader2 } from "lucide-react";

interface ShareDialogProps {
  isOpen: boolean;
  onClose: () => void;
  jsonData: string;
}

export function ShareDialog({ isOpen, onClose, jsonData }: ShareDialogProps) {
  const {
    isSharing,
    shareUrl,
    isGenerating,
    isCopied,
    createShare,
    copyShareUrl,
    clearShare,
  } = useShareStore();

  const [title, setTitle] = useState("");
  const [hasExpiration, setHasExpiration] = useState(false);
  const [expirationHours, setExpirationHours] = useState(24);

  const handleCreateLink = async () => {
    await createShare(
      jsonData,
      title || undefined,
      hasExpiration ? expirationHours : undefined
    );
  };

  const handleClose = () => {
    clearShare();
    setTitle("");
    setHasExpiration(false);
    setExpirationHours(24);
    onClose();
  };

  const handleCopyUrl = async () => {
    await copyShareUrl();
  };

  const handleOpenUrl = () => {
    if (shareUrl) {
      window.open(shareUrl, "_blank");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader className="space-y-3">
          <DialogTitle className="text-xl font-semibold">
            Share JSON Data
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground leading-relaxed">
            Create a shareable link for your JSON data. The link will be
            publicly accessible and can be shared with anyone.
          </DialogDescription>
        </DialogHeader>

        <div className="p-4">
          {isGenerating ? (
            <div className="space-y-6">
              <div className="text-center space-y-3 py-4">
                <div className="relative w-12 h-12 mx-auto">
                  <Skeleton className="w-12 h-12 rounded-full" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Loader2 className="h-6 w-6 text-primary animate-spin" />
                  </div>
                </div>
                <Skeleton className="h-6 w-48 mx-auto" />
                <Skeleton className="h-4 w-64 mx-auto" />
              </div>

              <div className="space-y-3">
                <Skeleton className="h-4 w-24" />
                <div className="flex space-x-2">
                  <Skeleton className="h-10 flex-1" />
                  <Skeleton className="h-10 w-10" />
                </div>
                <Skeleton className="h-3 w-48" />
              </div>

              <p className="text-sm text-center text-muted-foreground animate-pulse">
                Creating your shareable link...
              </p>
            </div>
          ) : !isSharing ? (
            <div className="space-y-6">
              <div className="space-y-3">
                <Label htmlFor="title" className="text-sm font-medium">
                  Title (optional)
                </Label>
                <Input
                  id="title"
                  placeholder="Enter a descriptive title for your JSON data"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="h-10"
                />
                <p className="text-xs text-muted-foreground">
                  Give your shared JSON a meaningful name to help others
                  understand what it contains.
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/30">
                  <div className="flex items-center space-x-3">
                    <Clock className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <Label
                        htmlFor="expiration"
                        className="text-sm font-medium cursor-pointer"
                      >
                        Set expiration time
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Links will automatically expire after the selected time
                      </p>
                    </div>
                  </div>
                  <Switch
                    id="expiration"
                    checked={hasExpiration}
                    onCheckedChange={setHasExpiration}
                  />
                </div>

                {hasExpiration && (
                  <div className="space-y-3 pl-4 border-l-2 border-primary/20">
                    <Label
                      htmlFor="expiration-hours"
                      className="text-sm font-medium"
                    >
                      Expires in
                    </Label>
                    <Select
                      value={expirationHours.toString()}
                      onValueChange={(value) =>
                        setExpirationHours(Number(value))
                      }
                    >
                      <SelectTrigger className="h-10">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 hour</SelectItem>
                        <SelectItem value="6">6 hours</SelectItem>
                        <SelectItem value="24">24 hours</SelectItem>
                        <SelectItem value="72">3 days</SelectItem>
                        <SelectItem value="168">1 week</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="text-center space-y-2 py-4">
                <div className="w-12 h-12 mx-auto bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
                  <Copy className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <h3 className="text-lg font-semibold">
                  Link Created Successfully!
                </h3>
                <p className="text-sm text-muted-foreground">
                  Your JSON data is now accessible via the link below.
                </p>
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-medium">Shareable URL</Label>
                <div className="flex space-x-2">
                  <Input
                    value={shareUrl || ""}
                    readOnly
                    className="font-mono text-sm h-10"
                  />
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size="sm"
                        variant={isCopied ? "default" : "outline"}
                        onClick={handleCopyUrl}
                        className={`h-10 px-3 ${
                          isCopied
                            ? "bg-green-500/10 hover:bg-green-500/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800"
                            : ""
                        }`}
                      >
                        {isCopied ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>
                        {isCopied
                          ? "Copied to clipboard!"
                          : "Copy link to clipboard"}
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <p className="text-xs text-muted-foreground">
                  {isCopied
                    ? "Link copied to clipboard!"
                    : "Click the copy button to copy the link to your clipboard."}
                </p>
              </div>

              <div className="flex space-x-3">
                <Button
                  variant="outline"
                  onClick={handleOpenUrl}
                  className="flex-1 h-10"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Open Link
                </Button>
                <Button
                  variant="outline"
                  onClick={clearShare}
                  className="h-10 px-3"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2 pt-4 border-t">
          {!isSharing ? (
            <>
              <Button
                variant="outline"
                onClick={handleClose}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateLink}
                disabled={isGenerating}
                className="w-full sm:w-auto"
              >
                {isGenerating ? "Creating Link..." : "Create Shareable Link"}
              </Button>
            </>
          ) : (
            <Button onClick={handleClose} className="w-full sm:w-auto">
              Done
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
