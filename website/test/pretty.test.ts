import assert from "node:assert/strict";
import { test } from "node:test";
import { pretty } from "../src/lib/pretty.ts";

test("the closing brace can land in column 80 including indentation and key", () => {
  const path = "x".repeat(80 - '  "items": { "$get": "" }'.length);
  const format = (key: string) => pretty({ items: { $get: key }, other: true });
  assert.equal(
    format(path).split("\n")[1],
    '  "items": { "$get": "' + path + '" },',
  );
  assert.equal(format(path + "x").split("\n")[1], '  "items": {');
});

test("only single-key lookups collapse inside a long array", () => {
  const value = [{ $get: 'row["a.b"]' }, { $get: "x", extra: "x".repeat(80) }];
  const text = pretty(value);
  assert.ok(text.includes('  { "$get": "row[\\"a.b\\"]" },'));
  assert.ok(text.includes('  {\n    "$get": "x",'));
  assert.deepEqual(JSON.parse(text), value);
});

test("arrays include the property name in the 80-column limit", () => {
  const item = "x".repeat(80 - '  "items": [""]'.length);
  const first = (s: string) => pretty({ items: [s], other: 0 }).split("\n")[1];
  assert.equal(first(item), '  "items": ["' + item + '"],');
  assert.equal(first(item + "x"), '  "items": [');
});

test("short arrays preserve nested lookups, punctuation and spaces in strings", () => {
  const value = { $sum: [{ $get: "quantity" }, 1, [2, "a,  b]"]] };
  const text = pretty(value);
  assert.equal(
    text,
    '{\n  "$sum": [{ "$get": "quantity" }, 1, [2, "a,  b]"]]\n}',
  );
  assert.deepEqual(JSON.parse(text), value);
});
