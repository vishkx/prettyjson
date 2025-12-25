import { useContext } from "react";
import { SettingsContext, type Settings } from "@/types/settings-context.types";

export function useSettings(): Settings {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
}
