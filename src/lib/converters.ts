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
    "\n"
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
 * Generate TypeScript interfaces from JSON
 */
export function jsonToTypeScript(
  json: unknown,
  rootName: string = "Root"
): string {
  const interfaces: Map<string, string> = new Map();
  const processedTypes: Set<string> = new Set();

  function inferType(value: unknown, name: string): string {
    if (value === null) {
      return "null";
    }

    switch (typeof value) {
      case "string":
        return "string";
      case "number":
        return "number";
      case "boolean":
        return "boolean";
      case "object":
        if (Array.isArray(value)) {
          if (value.length === 0) {
            return "unknown[]";
          }
          // Check if all items have the same type
          const itemTypes = new Set(value.map((item) => inferType(item, name)));
          if (itemTypes.size === 1) {
            const itemType = inferType(value[0], name);
            return `${itemType}[]`;
          }
          // Mixed array - use union type
          const types = Array.from(itemTypes).join(" | ");
          return `(${types})[]`;
        }
        // Object - create interface
        return generateInterface(value as Record<string, unknown>, name);
      default:
        return "unknown";
    }
  }

  function generateInterface(
    obj: Record<string, unknown>,
    name: string
  ): string {
    const interfaceName = toPascalCase(name);

    // Prevent infinite recursion for already processed types
    if (processedTypes.has(interfaceName)) {
      return interfaceName;
    }
    processedTypes.add(interfaceName);

    const properties: string[] = [];

    for (const [key, value] of Object.entries(obj)) {
      const propertyName = isValidIdentifier(key) ? key : `"${key}"`;
      const propertyType = inferType(value, key);
      properties.push(`  ${propertyName}: ${propertyType};`);
    }

    const interfaceDefinition = `interface ${interfaceName} {\n${properties.join(
      "\n"
    )}\n}`;
    interfaces.set(interfaceName, interfaceDefinition);

    return interfaceName;
  }

  // Start inference from root
  const rootType = inferType(json, rootName);

  // If root is not an object, create a type alias
  if (!interfaces.has(toPascalCase(rootName))) {
    const result = `type ${toPascalCase(rootName)} = ${rootType};`;
    return (
      Array.from(interfaces.values()).join("\n\n") +
      (interfaces.size > 0 ? "\n\n" : "") +
      result
    );
  }

  // Return all interfaces
  return Array.from(interfaces.values()).join("\n\n");
}

/**
 * Convert string to PascalCase
 */
function toPascalCase(str: string): string {
  return str
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, char) => char.toUpperCase())
    .replace(/^./, (char) => char.toUpperCase())
    .replace(/[^a-zA-Z0-9]/g, "");
}

/**
 * Check if a string is a valid JavaScript identifier
 */
function isValidIdentifier(str: string): boolean {
  return /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(str);
}
