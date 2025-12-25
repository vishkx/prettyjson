import { create } from "zustand";
import { toast } from "sonner";
import { createShareableLink } from "@/services/share-service";

interface ShareState {
  // State
  isSharing: boolean;
  shareUrl: string | null;
  shareId: string | null;
  isGenerating: boolean;
  isCopied: boolean;

  // Actions
  createShare: (
    jsonData: string,
    title?: string,
    expiresInHours?: number
  ) => Promise<void>;
  clearShare: () => void;
  copyShareUrl: () => Promise<void>;
}

export const useShareStore = create<ShareState>((set, get) => ({
  // Default state
  isSharing: false,
  shareUrl: null,
  shareId: null,
  isGenerating: false,
  isCopied: false,

  // Actions
  createShare: async (jsonData, title, expiresInHours) => {
    if (!jsonData.trim()) {
      toast.error("No JSON data to share");
      return;
    }

    try {
      set({ isGenerating: true });

      const expiresAt = expiresInHours
        ? new Date(Date.now() + expiresInHours * 60 * 60 * 1000).toISOString()
        : undefined;

      const result = await createShareableLink({
        json_data: jsonData,
        title,
        expires_at: expiresAt,
      });

      set({
        shareId: result.id,
        shareUrl: result.url,
        isSharing: true,
      });

      toast.success("Shareable link created!");
    } catch (error) {
      console.error("Failed to create shareable link:", error);
      toast.error("Failed to create shareable link. Please try again.");
    } finally {
      set({ isGenerating: false });
    }
  },

  clearShare: () => {
    set({
      shareUrl: null,
      shareId: null,
      isSharing: false,
      isCopied: false,
    });
  },

  copyShareUrl: async () => {
    const { shareUrl } = get();
    if (!shareUrl) return;

    try {
      await navigator.clipboard.writeText(shareUrl);
      set({ isCopied: true });
      toast.success("Share URL copied to clipboard!");

      // Reset the copied state after 2 seconds
      setTimeout(() => {
        set({ isCopied: false });
      }, 2000);
    } catch (error) {
      console.error("Failed to copy URL:", error);
      toast.error("Failed to copy URL to clipboard");
    }
  },
}));
