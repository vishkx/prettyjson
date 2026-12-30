import { LosslessNumber, parse, stringify } from "lossless-json";

// Plain integers up to 15 digits can use the faster native parser.
export const needsExact = (text: string) => /-0|\d{16}|\d[.eE]/.test(text);
export function readJson(text: string): unknown {
  if (!needsExact(text)) return JSON.parse(text);
  return parse(text, null, {
    // Match JSON.parse: the last value wins and the key keeps its first position.
    onDuplicateKey: ({ newValue }) => newValue,
    parseNumber: (raw) => {
      const n = Number(raw);
      return String(n) === raw &&
        (!Number.isInteger(n) || Number.isSafeInteger(n))
        ? n
        : new LosslessNumber(raw);
    },
  });
}
export function writeJson(value: unknown, indent = 2) {
  return stringify(value, null, indent) ?? "null";
}
export function nativeJson(text: string) {
  const parsed = JSON.parse(text);
  if (
    needsExact(text) &&
    JSON.stringify(parsed) !== writeJson(readJson(text), 0)
  )
    throw Error(
      "This conversion could change a number. Use JSON export to preserve precision.",
    );
  return parsed;
}
