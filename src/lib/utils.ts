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

/**
 * Escapes a JSON string for embedding within another string.
 * Converts: {"name": "John"} → "{\"name\": \"John\"}"
 */
export function escapeJsonString(input: string): string {
  // If the input looks like it's trying to be escaped already, just escape the whole thing
  return JSON.stringify(input);
}

/**
 * Unescapes a JSON string that was escaped/stringified.
 * Converts: "{\"name\": \"John\"}" → {"name": "John"}
 * Also handles: "{\n  \"name\": \"John\"\n}" with literal \n
 */
export function unescapeJsonString(input: string): string {
  const trimmed = input.trim();

  // Check if it starts and ends with quotes (it's a JSON string)
  if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
    try {
      // Parse it as a JSON string to unescape
      const unescaped = JSON.parse(trimmed);
      if (typeof unescaped === "string") {
        return unescaped;
      }
    } catch {
      // If parsing fails, try manual unescape
    }
  }

  // Try to manually unescape common escape sequences
  // This handles cases where the string isn't properly quoted
  let result = trimmed;

  // Replace escaped quotes
  result = result.replace(/\\"/g, '"');
  // Replace escaped backslashes
  result = result.replace(/\\\\/g, "\\");
  // Replace escaped newlines
  result = result.replace(/\\n/g, "\n");
  // Replace escaped tabs
  result = result.replace(/\\t/g, "\t");
  // Replace escaped carriage returns
  result = result.replace(/\\r/g, "\r");

  return result;
}
