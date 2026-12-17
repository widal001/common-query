import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "vitest";
import { parse as parseYaml, stringify as stringifyYaml } from "yaml";
import {
  jsonFormat,
  parseData,
  serializeData,
  type Format,
} from "../dist/index.js";

test("parses a JSON object", () => {
  const source = readFileSync(
    new URL("../../../../fixtures/codecs/basic.json", import.meta.url),
    "utf8",
  );
  assert.deepEqual(parseData(source), {
    title: "Inventory",
    fields: ["sku", "quantity"],
  });
});

test("JSON and YAML formats parse the same data", () => {
  const codecs = new URL("../../../../fixtures/codecs/", import.meta.url);
  const json = readFileSync(new URL("basic.json", codecs), "utf8");
  const yaml = readFileSync(new URL("basic.yaml", codecs), "utf8");
  const format: Format<string> = {
    parse: parseYaml,
    serialize: (value) => stringifyYaml(value),
  };
  const value = parseData(yaml, format);
  assert.deepEqual(value, parseData(json));
  assert.deepEqual(parseData(serializeData(value, format), format), value);
  assert.throws(() => parseData("[broken", format));
});

test("rejects malformed JSON", () => {
  for (const source of ["{", "{} {}"]) {
    assert.throws(() => parseData(source));
  }
});

test("uses the supplied parser and serializer", () => {
  const format = {
    parse: (source: string) => source.split(","),
    serialize: (value: unknown) => {
      assert.ok(Array.isArray(value));
      return value.join(",");
    },
  };
  assert.equal(
    serializeData(parseData("A123,B456", format), format),
    "A123,B456",
  );
  assert.equal(serializeData({ code: "A123" }), '{"code":"A123"}');
});

test("round-trips root arrays and scalars through JSON", () => {
  for (const value of [["A123"], "A123", 1, false, null]) {
    assert.deepEqual(parseData(serializeData(value)), value);
  }
  assert.throws(() => serializeData(undefined));
});

test("the default JSON format is interchangeable with custom formats", () => {
  assert.deepEqual(parseData(serializeData([1], jsonFormat), jsonFormat), [1]);
  assert.deepEqual(jsonFormat.parse(jsonFormat.serialize([1])), [1]);
});
