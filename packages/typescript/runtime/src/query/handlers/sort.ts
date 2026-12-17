import { isDataObject } from "../value.js";
import { order } from "../order.js";
import type { EvaluationContext } from "./context.js";

type Key = string | number | null | undefined;

function criteria(by: unknown) {
  if (!Array.isArray(by) || by.length === 0)
    throw new Error("$sort.by requires a nonempty array");
  return by.map((entry) => {
    if (
      !isDataObject(entry) ||
      !Object.hasOwn(entry, "value") ||
      (entry.order !== undefined &&
        entry.order !== "asc" &&
        entry.order !== "desc")
    )
      throw new Error("Invalid $sort criterion");
    return { value: entry.value, direction: entry.order === "desc" ? -1 : 1 };
  });
}

function compare(a: Key, b: Key, direction: number) {
  if (a == null || b == null) return Number(a == null) - Number(b == null);
  return direction * order(a, b);
}

export function evaluateSort(
  argument: unknown,
  { scope, location, evaluate }: EvaluationContext,
) {
  if (!isDataObject(argument) || !("items" in argument) || "order" in argument)
    throw new Error("Invalid $sort arguments");
  const by = criteria(
    argument.by === undefined
      ? [{ value: { $get: "$$CURRENT" } }]
      : argument.by,
  );
  const items = evaluate(argument.items, scope, location + ".$sort.items");
  if (items == null) return items;
  if (!Array.isArray(items)) throw new Error("$sort expects a list");
  const types: string[] = [];
  const rows = items.map((item, index) => {
    const keys = by.map(({ value }, i) => {
      const key = evaluate(
        value,
        item,
        location + ".$sort.by[" + i + "]",
        index,
      );
      if (key == null) return key;
      if (
        typeof key !== "string" &&
        (typeof key !== "number" || !Number.isFinite(key))
      )
        throw new Error("Expected a number or string");
      types[i] ??= typeof key;
      if (types[i] !== typeof key)
        throw new Error("Sort keys must have the same type");
      return key;
    });
    return { item, keys };
  });
  return rows
    .sort((a, b) => {
      for (const [i, { direction }] of by.entries()) {
        const result = compare(a.keys[i], b.keys[i], direction);
        if (result) return result;
      }
      return 0;
    })
    .map((row) => row.item);
}
