import { isDataObject } from "../../document/index.js";
import { order } from "../order.js";
import type { EvaluationContext } from "./context.js";

/** Sort a new list by one numeric or string key per item. */
export function evaluateSort(
  argument: unknown,
  { scope, location, evaluate }: EvaluationContext,
): unknown {
  if (
    !isDataObject(argument) ||
    !Object.hasOwn(argument, "items") ||
    (Object.hasOwn(argument, "order") &&
      argument.order !== "asc" &&
      argument.order !== "desc")
  ) {
    throw new Error(`${location}: invalid $sort arguments`);
  }
  const items = evaluate(argument.items, scope, `${location}.$sort.items`);
  if (items === undefined) return undefined;
  if (!Array.isArray(items))
    throw new Error(`${location}: $sort expects a list`);
  const rows = items.map((item, index) => {
    const path = `${location}.$sort.by[${index}]`;
    const key = Object.hasOwn(argument, "by")
      ? evaluate(argument.by, item, path)
      : item;
    if (
      typeof key !== "string" &&
      (typeof key !== "number" || !Number.isFinite(key))
    ) {
      throw new Error(`${path}: expected a number or string`);
    }
    return { key, item };
  });
  if (rows.some(({ key }) => typeof key !== typeof rows[0].key)) {
    throw new Error(`${location}: sort keys must have the same type`);
  }
  const direction = argument.order === "desc" ? -1 : 1;
  return rows
    .sort((a, b) => direction * order(a.key, b.key))
    .map(({ item }) => item);
}
