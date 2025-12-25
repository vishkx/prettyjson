import { useState, useEffect, type ReactNode } from "react";
import {
  SettingsContext,
  type DownloadFormat,
} from "@/types/settings-context.types";

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [indent, setIndent] = useState(2);
  const [wrap, setWrap] = useState(true);
  const [downloadFormat, setDownloadFormat] =
    useState<DownloadFormat>("pretty");
  const [downloadFilename, setDownloadFilename] = useState("pretty");

  // Hydrate settings from localStorage on mount
  useEffect(() => {
    try {
      const savedIndent = localStorage.getItem("pj:indent");
      const savedWrap = localStorage.getItem("pj:wrap");
      const savedDownloadFormat = localStorage.getItem("pj:downloadFormat");
      const savedDownloadFilename = localStorage.getItem("pj:downloadFilename");

      if (savedIndent != null) {
        const parsed = Number(savedIndent);
        if (!Number.isNaN(parsed)) setIndent(parsed);
      }
      if (savedWrap != null) setWrap(savedWrap === "1");
      if (savedDownloadFormat != null) {
        setDownloadFormat(savedDownloadFormat as DownloadFormat);
      }
      if (savedDownloadFilename != null) {
        setDownloadFilename(savedDownloadFilename);
      }
    } catch {
      /* ignore unavailable storage */
    }
  }, []);

  // Persist settings to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("pj:indent", String(indent));
    } catch {
      /* ignore */
    }
  }, [indent]);
  useEffect(() => {
    try {
      localStorage.setItem("pj:wrap", wrap ? "1" : "0");
    } catch {
      /* ignore */
    }
  }, [wrap]);
  useEffect(() => {
    try {
      localStorage.setItem("pj:downloadFormat", downloadFormat);
    } catch {
      /* ignore */
    }
  }, [downloadFormat]);
  useEffect(() => {
    try {
      localStorage.setItem("pj:downloadFilename", downloadFilename);
    } catch {
      /* ignore */
    }
  }, [downloadFilename]);

  const value = {
    indent,
    wrap,
    downloadFormat,
    downloadFilename,
    setIndent,
    setWrap,
    setDownloadFormat,
    setDownloadFilename,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}
