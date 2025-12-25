import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const SAMPLE_JSON = {
  tool: "PrettyJSON",
  version: 1.0,
  features: [
    { name: "Formatting", enabled: true },
    { name: "Syntax Highlighting", enabled: true },
    { name: "Theme Toggle", enabled: true },
  ],
  isAwesome: true,
  bugs: null,
};

export function getSampleJsonString(space: number = 2): string {
  return JSON.stringify(SAMPLE_JSON, null, space);
}
