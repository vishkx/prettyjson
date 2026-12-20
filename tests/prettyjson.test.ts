import { test, expect } from "bun:test";
import { NextRequest } from "next/server";
import { POST, GET } from "../src/app/api/share/route";
import { GET as cleanup } from "../src/app/api/cron/cleanup/route";
import { formatInput } from "../src/lib/format-input";
import { jsonToTypeScript } from "../src/lib/converters";
import { flatten, unflatten, transform } from "../src/lib/json-tools";

test("mixed arrays preserve both shapes and escaped keys", () => {
  expect(jsonToTypeScript([{ id: 1 }, { 'a"b': false }])).toBe(
    'type Root = Array<{ "id": number; } | { "a\\"b": boolean; }>;',
  );
});

test("flatten round trips object keys, arrays, empty containers and scalars", () => {
  expect(() => unflatten({ $: {}, '$["x"]': 1 })).toThrow();
  for (const data of [
    1,
    null,
    [],
    {},
    [{ "0": [null, [], {}], "a.b": true, 'x"]': 2 }],
    JSON.parse('{"__proto__":{"x":1}}'),
  ]) {
    expect(JSON.stringify(unflatten(flatten(data)))).toBe(JSON.stringify(data));
  }
  expect(() => unflatten({ "$[0]": 1, '$["a"]': 2 })).toThrow();
});

test("sort keeps prototype-like keys and reports invalid JSON", () => {
  const opts = { sortKeys: true, indent: 0 };
  expect(formatInput({ ...opts, input: '{"z":1,"__proto__":2}' }).output).toBe(
    '{"__proto__":2,"z":1}',
  );
  expect(formatInput({ ...opts, input: "{" }).error).toContain("Invalid JSON");
});

test("repair and query", () => {
  expect(transform("{a:'x',}", "Repair", "")).toEqual({ a: "x" });
  expect(transform('[{"a":1},{"a":2}]', "JSONPath", "$[*].a")).toEqual([1, 2]);
});

test("schema accepts valid values and rejects mismatches", () => {
  expect(transform("42", "Schema", '{"type":"integer"}')).toBe(42);
  expect(() => transform("false", "Schema", '{"type":"integer"}')).toThrow();
});

const url = "http://localhost/api/share";
test("invalid shares are rejected before database access", async () => {
  for (const body of [
    "bad",
    "null",
    "{}",
    '{"json_data":"oops"}',
    '{"json_data":"{}","expires_at":"bad"}',
  ]) {
    expect(
      (await POST(new NextRequest(url, { method: "POST", body }))).status,
    ).toBe(400);
  }
  expect((await GET(new NextRequest(url + "?id=bad"))).status).toBe(400);
  expect(
    (
      await POST(
        new NextRequest(url, { method: "POST", body: "x".repeat(1048577) }),
      )
    ).status,
  ).toBe(413);
});

test("cleanup requires a secret", async () => {
  expect((await cleanup(new NextRequest(url))).status).toBe(401);
});
