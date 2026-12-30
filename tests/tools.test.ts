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

test("repeated keys keep the last value in the first position, as JSON.parse does", () => {
  // Each pair is a document and its expected minified output.
  const cases = [
    ['{"a":1,"b":2,"a":3}', '{"a":3,"b":2}'],
    ['{"a":1.5,"a":2}', '{"a":2}'],
    ['{"a":1,"b":-0,"a":1.50}', '{"a":1.50,"b":-0}'],
    ['{"a":1e2,"b":0,"a":1E+2}', '{"a":1E+2,"b":0}'],
    ['{"a":1.0,"b":2,"a":1.0}', '{"a":1.0,"b":2}'],
    [
      '{"id":9007199254740993,"b":0,"id":9007199254740995}',
      '{"id":9007199254740995,"b":0}',
    ],
    [
      '[{"o":{"x":1.0,"y":1},"n":0,"o":{"y":2.0,"y":3.0}}]',
      '[{"o":{"y":3.0},"n":0}]',
    ],
    ['{"a":[],"b":1.0,"a":{}}', '{"a":{},"b":1.0}'],
    ['{"a":{"x":1.0},"a":null}', '{"a":null}'],
    [
      '{"__proto__":{"x":1.0},"b":0,"__proto__":2.0}',
      '{"__proto__":2.0,"b":0}',
    ],
    ['{"b":0,"2":1.0,"1":0,"2":2.0}', '{"1":0,"2":2.0,"b":0}'],
    ['{"a":1.0,"\\u0061":2.0}', '{"a":2.0}'],
  ];
  for (const [input, expected] of cases) {
    expect(formatInput({ input, indent: 0, sortKeys: false })).toEqual({
      output: expected,
    });
    // Without the exact spellings, the result is what JSON.parse gives.
    expect(JSON.stringify(JSON.parse(expected))).toBe(
      JSON.stringify(JSON.parse(input)),
    );
  }
});
test("tools accept repeated keys next to exact numbers", () => {
  const text = '{"a":1.5,"b":{"id":1,"id":9007199254740993},"a":2}';
  expect(formatInput({ input: text, indent: 0, sortKeys: true }).output).toBe(
    '{"a":2,"b":{"id":9007199254740993}}',
  );
  expect(writeJson(transform(text, "Flatten", ""), 0)).toBe(
    '{"$[\\"a\\"]":2,"$[\\"b\\"][\\"id\\"]":9007199254740993}',
  );
  expect(convert(text, "XML")).toContain(">9007199254740993<");
  expect(nativeJson('{"a":1.0,"a":2.5}')).toEqual({ a: 2.5 });
  // A number that would change still stops the conversion.
  expect(() => nativeJson(text)).toThrow("could change a number");
});
