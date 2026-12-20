export const operations = [
  "Repair",
  "Import YAML",
  "Flatten",
  "Unflatten",
  "JSONPath",
  "Schema",
  "Generate schema",
  "Search",
  "Decode JWT",
  "Graph",
  "XML",
  "TOML",
  "JavaScript",
] as const;
export type Operation = (typeof operations)[number];
export function privateInput(text: string) {
  return isToken(text) || /"verification"\s*:\s*"Not verified"/.test(text);
}
export const isToken = (text: string) =>
  /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*$/.test(text.trim());
