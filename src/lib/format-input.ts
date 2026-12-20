import { needsExact, readJson, writeJson } from "./exact-json";
import { sortKeysRecursively } from "./utils";

export function formatInput({
  input,
  indent,
  sortKeys,
}: {
  input: string;
  indent: number;
  sortKeys: boolean;
}) {
  try {
    const value = readJson(input);
    const result = sortKeys ? sortKeysRecursively(value) : value;
    return {
      output: needsExact(input)
        ? writeJson(result, indent)
        : JSON.stringify(result, null, indent),
    };
  } catch (error) {
    return {
      error:
        "Invalid JSON: " +
        (error instanceof Error ? error.message : String(error)),
    };
  }
}
