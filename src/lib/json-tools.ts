import {parse as parseYaml} from "yaml";
import { LosslessNumber } from "lossless-json";
import { parse as parseToml, stringify as toml } from "smol-toml";
import { readJson, writeJson, nativeJson } from "./exact-json";
import { sortKeysRecursively } from "./utils";
import { isToken, type Operation } from "./tool-list";
import { jsonrepair } from "jsonrepair";
import { JSONPath } from "jsonpath-plus";
import Ajv from "ajv";

export function flatten(value: unknown) {
  const entries: Record<string, unknown> = Object.create(null);
  function visit(item: unknown, path: string) {
    if (
      item &&
      !(item instanceof LosslessNumber) &&
      typeof item === "object" &&
      Object.keys(item).length
    ) {
      for (const [key, child] of Object.entries(item)) {
        const part = Array.isArray(item) ? key : JSON.stringify(key);
        visit(child, path + "[" + part + "]");
      }
    } else entries[path] = item;
  }
  visit(value, "$");
  return entries;
}

export function unflatten(value: unknown) {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    !Object.keys(value).length
  )
    throw Error("Expected a map of paths from Flatten");
  const root: Record<string, unknown> = Object.create(null);
  const containers = new WeakSet<object>();
  for (const [path, leaf] of Object.entries(value)) {
    const tokens = path.match(/\[(?:"(?:[^"\\]|\\.)*"|\d+)\]/g) ?? [];
    if ("$" + tokens.join("") !== path) throw Error("Invalid path: " + path);
    let node = root;
    let key = "$";
    for (const token of tokens) {
      const next = JSON.parse(token.slice(1, -1));
      const array = typeof next === "number";
      if (array && next > 1000000) throw Error("Array index too large");
      if (!Object.hasOwn(node, key)) {
        const container = array ? [] : Object.create(null);
        containers.add(container);
        node[key] = container;
      }
      const child = node[key];
      if (
        !child ||
        typeof child !== "object" ||
        !containers.has(child) ||
        Array.isArray(child) !== array
      )
        throw Error("Conflicting paths");
      node = child as Record<string, unknown>;
      key = String(next);
    }
    if (Object.hasOwn(node, key)) throw Error("Duplicate or conflicting paths");
    node[key] = leaf;
  }
  return root.$;
}

function schemaFor(value: unknown): unknown {
  if (Array.isArray(value)) {
    const variants = [
      ...new Map(
        value.map((item) => {
          const schema = schemaFor(item);
          return [JSON.stringify(schema), schema];
        }),
      ).values(),
    ];
    return {
      type: "array",
      items: variants.length > 1 ? { anyOf: variants } : (variants[0] ?? {}),
    };
  }
  if (value instanceof LosslessNumber || typeof value === "number")
    return { type: "number" };
  if (value === null) return { type: "null" };
  if (typeof value !== "object") return { type: typeof value };
  const properties = Object.fromEntries(
    Object.entries(value).map(([key, child]) => [key, schemaFor(child)]),
  );
  return {
    type: "object",
    properties,
    ...(Object.keys(properties).length
      ? { required: Object.keys(properties) }
      : {}),
  };
}

function decodePart(segment: string) {
  const bytes = Uint8Array.from(
    atob(segment.replaceAll("-", "+").replaceAll("_", "/")),
    (char) => char.charCodeAt(0),
  );
  const obj = readJson(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  if (
    !obj ||
    typeof obj !== "object" ||
    Array.isArray(obj) ||
    obj instanceof LosslessNumber
  )
    throw Error("Invalid JWT object");
  return obj;
}

function xml(value: unknown, name = "json", key?: string): string {
  function escape(text: string) {
    if (
      /[^\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/u.test(
        text,
      )
    )
      throw Error("Unsupported XML character");
    return text
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("\r", "&#13;")
      .replaceAll("\n", "&#10;")
      .replaceAll("\t", "&#9;");
  }
  const type =
    value === null
      ? "null"
      : value instanceof LosslessNumber
        ? "number"
        : Array.isArray(value)
          ? "array"
          : typeof value;
  const body =
    type === "object" || type === "array"
      ? Object.entries(value as object)
          .map(([k, v]) =>
            xml(
              v,
              type === "array" ? "item" : "field",
              type === "array" ? undefined : k,
            ),
          )
          .join("")
      : escape(String(value ?? ""));
  return (
    "<" +
    name +
    (key === undefined ? "" : ' key="' + escape(key) + '"') +
    ' type="' +
    type +
    '">' +
    body +
    "</" +
    name +
    ">"
  );
}

export function convert(input: string, action: Operation) {
  if (action === "XML") return xml(readJson(input));
  if (action === "TOML") {
    const value = nativeJson(input);
    if (!value || typeof value !== "object" || Array.isArray(value))
      throw Error("TOML requires an object");
    const text = toml(value);
    if (JSON.stringify(parseToml(text)) !== JSON.stringify(value)) {
      const normalize = (v: unknown) => JSON.stringify(sortKeysRecursively(v));
      if (normalize(parseToml(text)) !== normalize(value))
        throw Error("This document cannot be represented faithfully as TOML");
    }
    return text;
  }
  return (
    "export default JSON.parse(" +
    JSON.stringify(writeJson(nativeJson(input), 0)) +
    ");\n"
  );
}

export function transform(input: string, action: Operation, arg: string) {
  if(action==="Import YAML") return parseYaml(input,{intAsBigInt:true,maxAliasCount:25,logLevel:"silent"});
  if (action === "Decode JWT") {
    if (!isToken(input)) throw Error("Enter a three-part JWT");
    const [header, payload] = input.trim().split(".");
    return {
      verification: "Not verified",
      header: decodePart(header),
      payload: decodePart(payload),
    };
  }
  const data = readJson(action === "Repair" ? jsonrepair(input) : input);
  switch (action) {
    case "Generate schema":
      return {
        $schema: "http://json-schema.org/draft-07/schema#",
        ...(schemaFor(data) as object),
      };
    case "Search": {
      const needle = arg.trim().toLowerCase();
      if (!needle) throw Error("Enter a key, value or path");
      return Object.entries(flatten(data))
        .filter(
          ([path, value]) =>
            path.toLowerCase().includes(needle) ||
            String(value).toLowerCase().includes(needle),
        )
        .map(([path, value]) => ({ path, value }));
    }
    case "Flatten":
      return flatten(data);
    case "Unflatten":
      return unflatten(data);
    case "JSONPath":
      if (!arg.startsWith("$")) throw Error("Start the path with $");
      return JSONPath({ path: arg, json: data as object, eval: false });
    case "Schema": {
      const ajv = new Ajv({ ownProperties: true });
      if (!ajv.validate(nativeJson(arg), nativeJson(input)))
        throw Error(ajv.errorsText());
      return data;
    }
    default:
      return data;
  }
}
