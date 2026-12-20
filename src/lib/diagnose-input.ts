import {
  parse as check,
  printParseErrorCode,
  type ParseError,
} from "jsonc-parser";
import JSON5 from "json5";
import { parseDocument, isMap, isSeq } from "yaml";
import { isToken } from "./tool-list";

export function diagnose(input: string) {
  if (isToken(input))
    return "JWT detected. Choose Decode JWT to inspect unverified claims locally.";
  const errors: ParseError[] = [];
  check(input, errors, { disallowComments: true });
  const issue = errors[0];
  const lines = input.slice(0, issue?.offset ?? input.length).split(/\r\n?|\n/);
  const location =
    "Line " + lines.length + ", column " + (lines[lines.length - 1].length + 1);
  const reason = issue
    ? printParseErrorCode(issue.error).replace(/([a-z])([A-Z])/g, "$1 $2")
    : "Invalid JSON";
  let hint = "";
  if (input.length < 100000) {
    try {
      JSON5.parse(input);
      hint = " JSON5 detected. Try Repair.";
    } catch {
      const doc = parseDocument(input, { logLevel: "silent" });
      if (
        !/^[{[]/.test(input.trim()) &&
        !doc.errors.length &&
        (isMap(doc.contents) || isSeq(doc.contents))
      )
        hint = " YAML detected. Choose Import YAML.";
    }
  }
  return location + " — " + reason + "." + hint;
}
