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

/**
 * Recursively sorts all object keys alphabetically.
 * Works with nested objects and arrays.
 */
export function sortKeysRecursively<T>(obj: T): T {
  if (obj === null || typeof obj !== "object") {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(sortKeysRecursively) as T;
  }

  const sortedKeys = Object.keys(obj).sort((a, b) =>
    a.toLowerCase().localeCompare(b.toLowerCase())
  );

  const sortedObj: Record<string, unknown> = {};
  for (const key of sortedKeys) {
    sortedObj[key] = sortKeysRecursively((obj as Record<string, unknown>)[key]);
  }

  return sortedObj as T;
}
