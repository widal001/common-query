import assert from "node:assert/strict";
import type { Transforms } from "../../dist/index.js";
import { list, object, text } from "./value.js";

export const objects: Transforms = {
  "object-entries": (value, { keyField, valueField }) =>
    Object.keys(object(value))
      .sort()
      .map((key) => ({
        [text(keyField)]: key,
        [text(valueField)]: object(value)[key],
      })),
  "merge-objects": (value, { precedence }) => {
    assert.equal(precedence, "last");
    return Object.fromEntries(
      list(value).flatMap((item) => Object.entries(object(item))),
    );
  },
  "rename-key": (value, params) => {
    const source = object(value);
    assert.equal(params.onCollision, "error");
    const dest = text(params.to);
    assert.ok(!Object.hasOwn(source, dest));
    return Object.fromEntries(
      Object.entries(source).map(([key, item]) => [
        key === params.from ? dest : key,
        item,
      ]),
    );
  },
  "remove-key-recursive": (value, { key }) => removeRecursive(value, text(key)),
  "remove-path": (value, { path }) =>
    editPath(value, list(path), (target, key) => {
      delete target[key];
    }),
  "set-path": (value, { path, replacement }) =>
    editPath(value, list(path), (target, key) => {
      target[key] = replacement;
    }),
  "enrich-by-lookup": (value, { key, into }) => {
    const { products, lines } = object(value);
    return list(lines).map((value) => {
      const row = object(value);
      const id = text(row[text(key)]);
      return Object.hasOwn(object(products), id)
        ? { ...row, [text(into)]: object(products)[id] }
        : row;
    });
  },
};

function removeRecursive(value: unknown, key: string): unknown {
  if (Array.isArray(value))
    return value.map((item) => removeRecursive(item, key));
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([name]) => name !== key)
      .map(([name, child]) => [name, removeRecursive(child, key)]),
  );
}

function editPath(
  value: unknown,
  path: unknown[],
  update: (target: Record<string, unknown>, key: string) => void,
): unknown {
  const result = object(structuredClone(value));
  let target = result;
  for (const step of path.slice(0, -1)) target = object(target[text(step)]);
  update(target, text(path.at(-1)));
  return result;
}
