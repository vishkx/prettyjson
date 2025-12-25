import { createContext } from "react";

export type DownloadFormat = "json" | "json5" | "minified" | "pretty";

export type Settings = {
  indent: number;
  wrap: boolean;
  downloadFormat: DownloadFormat;
  downloadFilename: string;
  setIndent: (value: number) => void;
  setWrap: (value: boolean) => void;
  setDownloadFormat: (value: DownloadFormat) => void;
  setDownloadFilename: (value: string) => void;
};

export const SettingsContext = createContext<Settings | undefined>(undefined);
