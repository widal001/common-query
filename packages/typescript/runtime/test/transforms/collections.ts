import assert from "node:assert/strict";
import type { Transforms } from "../../dist/index.js";
import { list, number, object, text } from "./value.js";

export const collections: Transforms = {
  "unique-stable": (value) => [...new Set(list(value))],
  "flatten-one": (value) => list(value).flatMap(list),
  zip: (value, { unequalLength }) => {
    assert.equal(unequalLength, "null-pad");
    return zip(list(value).map(list));
  },
  last: (value) => list(value).at(-1),
  "group-sum": (value, { key, amount }) => {
    const totals = new Map<string, number>();
    for (const row of list(value).map(object)) {
      const group = text(row[text(key)]);
      totals.set(group, (totals.get(group) ?? 0) + number(row[text(amount)]));
    }
    return Object.fromEntries(totals);
  },
  "index-by": (value, { key, value: field, onDuplicate }) => {
    assert.equal(onDuplicate, "error");
    const index = new Map<string, unknown>();
    for (const row of list(value).map(object)) {
      const name = text(row[text(key)]);
      assert.ok(!index.has(name), `Duplicate key ${name}`);
      index.set(name, row[text(field)]);
    }
    return Object.fromEntries(index);
  },
  "zip-to-object": (value, { unequalLength }) => {
    const { headers, values } = object(value);
    const keys = list(headers).map(text);
    const data = list(values);
    assert.equal(new Set(keys).size, keys.length);
    assert.ok(
      data.length === keys.length ||
        (unequalLength === "null-pad" && data.length < keys.length),
    );
    return Object.fromEntries(keys.map((key, i) => [key, data[i] ?? null]));
  },
};

function zip(columns: unknown[][]): unknown[][] {
  const length = columns.reduce(
    (max, column) => Math.max(max, column.length),
    0,
  );
  return Array.from({ length }, (_, index) =>
    columns.map((column) => column[index] ?? null),
  );
}
