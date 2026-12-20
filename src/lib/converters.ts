import { stringify as yamlStringify } from "yaml";

/**
 * Convert JSON to YAML format
 */
export function jsonToYaml(json: unknown, indent: number = 2): string {
  return yamlStringify(json, { indent });
}

/**
 * Convert JSON array to CSV format
 * Returns content and optional error message
 */
export function jsonToCsv(json: unknown): { content: string; error?: string } {
  // Check if the input is an array
  if (!Array.isArray(json)) {
    return {
      content: "",
      error:
        "CSV export requires an array of objects. Please provide a JSON array.",
    };
  }

  if (json.length === 0) {
    return { content: "", error: "The array is empty. Nothing to export." };
  }

  // Check if array contains objects
  const firstItem = json[0];
  if (
    typeof firstItem !== "object" ||
    firstItem === null ||
    Array.isArray(firstItem)
  ) {
    // Handle array of primitives
    const headers = ["value"];
    const rows = json.map((item) => escapeCSVValue(String(item)));
    return { content: [headers.join(","), ...rows].join("\n") };
  }

  // Get all unique keys from all objects
  const allKeys = new Set<string>();
  for (const item of json) {
    if (typeof item === "object" && item !== null && !Array.isArray(item)) {
      Object.keys(item).forEach((key) => allKeys.add(key));
    }
  }

  const headers = Array.from(allKeys);

  // Build CSV rows
  const rows = json.map((item) => {
    if (typeof item !== "object" || item === null || Array.isArray(item)) {
      return headers.map(() => "").join(",");
    }

    return headers
      .map((header) => {
        const value = (item as Record<string, unknown>)[header];
        if (value === undefined || value === null) {
          return "";
        }
        if (typeof value === "object") {
          // Stringify complex objects
          return escapeCSVValue(JSON.stringify(value));
        }
        return escapeCSVValue(String(value));
      })
      .join(",");
  });

  const csvContent = [headers.map(escapeCSVValue).join(","), ...rows].join(
    "\n",
  );
  return { content: csvContent };
}

/**
 * Escape a value for CSV format
 */
function escapeCSVValue(value: string): string {
  // If the value contains comma, newline, or double quote, wrap in quotes
  if (value.includes(",") || value.includes("\n") || value.includes('"')) {
    // Escape double quotes by doubling them
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * Generate a TypeScript type from JSON
 */
export function jsonToTypeScript(
  json: unknown,
  rootName: string = "Root",
): string {
  function infer(value: unknown): string {
    if (value === null) return "null";
    if (Array.isArray(value)) {
      const types = new Set(value.map(infer));
      return "Array<" + (Array.from(types).join(" | ") || "unknown") + ">";
    }
    if (typeof value !== "object") return typeof value;
    const fields = Object.entries(value).map(
      ([key, item]) => JSON.stringify(key) + ": " + infer(item) + ";",
    );
    return fields.length
      ? "{ " + fields.join(" ") + " }"
      : "Record<string, never>";
  }

  const name = /^[a-zA-Z_$][\w$]*$/.test(rootName) ? rootName : "Root";
  return "type " + name + " = " + infer(json) + ";";
}
