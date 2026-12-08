import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "vitest";
import { parse as parseYaml } from "yaml";
import { parseData, serializeData } from "../dist/index.js";

test("decodes a JSON object", () => {
  const source = readFileSync(
    new URL("../../../fixtures/codecs/basic.json", import.meta.url),
    "utf8",
  );
  assert.deepEqual(parseData(source), {
    title: "Inventory",
    fields: ["sku", "quantity"],
  });
});

test("JSON and YAML codecs decode the same data", () => {
  const codecs = new URL("../../../fixtures/codecs/", import.meta.url);
  const json = readFileSync(new URL("basic.json", codecs), "utf8");
  const yaml = readFileSync(new URL("basic.yaml", codecs), "utf8");
  assert.deepEqual(parseData(yaml, { decode: parseYaml }), parseData(json));
});

test("rejects malformed JSON", () => {
  for (const source of ["{", "{} {}"]) {
    assert.throws(() => parseData(source));
  }
});

test("uses the supplied decoder and encoder", () => {
  const codec = {
    decode: (source: string) => source.split(","),
    encode: (value: unknown) => {
      assert.ok(Array.isArray(value));
      return value.join(",");
    },
  };
  assert.equal(
    serializeData(parseData("A123,B456", codec), codec),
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
