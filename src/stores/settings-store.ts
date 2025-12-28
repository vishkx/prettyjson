import { create } from "zustand";
import { persist } from "zustand/middleware";

export type DownloadFormat =
  | "json"
  | "json5"
  | "minified"
  | "pretty"
  | "yaml"
  | "csv"
  | "typescript";

interface SettingsState {
  // State
  indent: number;
  wrap: boolean;
  sortKeys: boolean;
  downloadFormat: DownloadFormat;
  downloadFilename: string;

  // Actions
  setIndent: (value: number) => void;
  setWrap: (value: boolean) => void;
  setSortKeys: (value: boolean) => void;
  setDownloadFormat: (value: DownloadFormat) => void;
  setDownloadFilename: (value: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      // Default state
      indent: 2,
      wrap: true,
      sortKeys: false,
      downloadFormat: "pretty",
      downloadFilename: "pretty",

      // Actions
      setIndent: (value) => set({ indent: value }),
      setWrap: (value) => set({ wrap: value }),
      setSortKeys: (value) => set({ sortKeys: value }),
      setDownloadFormat: (value) => set({ downloadFormat: value }),
      setDownloadFilename: (value) => set({ downloadFilename: value }),
    }),
    {
      name: "pj-settings", // localStorage key
    }
  )
);
