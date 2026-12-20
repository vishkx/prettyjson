import { test, expect } from "bun:test";
import { readJson, writeJson, nativeJson } from "../src/lib/exact-json";
import { transform, convert } from "../src/lib/json-tools";
import { formatInput } from "../src/lib/format-input";

test("numeric spellings survive sorting, pretty printing, minifying and flattening", () => {
  const sample =
    '{"a":[9007199254740993,-0,1.000,1e400,0.12345678901234567890],"z":"1e999"}';
  const pretty = formatInput({
    input: sample,
    indent: 2,
    sortKeys: true,
  }).output!;
  expect(
    formatInput({ input: pretty, indent: 0, sortKeys: false }).output,
  ).toBe(sample);
  const flat = writeJson(transform(sample, "Flatten", ""));
  expect(writeJson(transform(flat, "Unflatten", ""), 0)).toBe(sample);
  expect(() => nativeJson(sample)).toThrow();
});
test("sample schema handles mixed arrays and escaped keys", () => {
  const text = '[{"a.b":true},{"a.b":null},42]';
  const schema = transform(text, "Generate schema", "");
  expect(transform(text, "Schema", JSON.stringify(schema))).toEqual(
    JSON.parse(text),
  );
  expect(() =>
    transform("[false]", "Schema", JSON.stringify(schema)),
  ).toThrow();
});
test("search matches values and paths without changing numbers", () => {
  const data = '{"group":[{"name":"Dahlia","id":9007199254740993}]}';
  expect(transform(data, "Search", "dahlia")).toEqual([
    { path: '$["group"][0]["name"]', value: "Dahlia" },
  ]);
  expect(writeJson(transform(data, "Search", "id"))).toContain(
    "9007199254740993",
  );
  expect(transform(data, "Search", "[0]")).toHaveLength(2);
});
test("JWT supports UTF-8 claims and never asserts authenticity", () => {
  const body = Buffer.from(JSON.stringify({ name: "नमस्ते" })).toString(
    "base64url",
  );
  expect(transform("e30." + body + ".", "Decode JWT", "")).toEqual({
    header: {},
    verification: "Not verified",
    payload: { name: "नमस्ते" },
  });
  expect(() => transform("bad", "Decode JWT", "")).toThrow();
});
test("converters escape strings and reject unsupported conversions", () => {
  expect(convert('{"a&b":"<tag>"}', "XML")).toContain(
    'key="a&amp;b" type="string">&lt;tag&gt;',
  );
  expect(convert('{"x":1}', "TOML")).toContain("x = 1");
  expect(() => convert('{"x":null}', "TOML")).toThrow();
  expect(convert('{"x":1}', "JavaScript")).toContain(
    "export default JSON.parse",
  );
  expect(() => convert('{"id":9007199254740993}', "JavaScript")).toThrow();
  expect(writeJson(readJson('{"__proto__":1.0}'), 0)).toBe('{"__proto__":1.0}');
});

import { diagnose } from "../src/lib/diagnose-input";
test("locates syntax errors and recognizes alternate inputs", () => {
  expect(diagnose('{\n  "x": }')).toBe("Line 2, column 8 — Value Expected.");
  expect(diagnose("{a:1}")).toContain("JSON5");
  expect(diagnose("name: Ada")).toContain("YAML");
  expect(diagnose("e30.e30.")).toContain("JWT");
  expect(
    writeJson(transform("id: 9007199254740993", "Import YAML", ""), 0),
  ).toBe('{"id":9007199254740993}');
});
