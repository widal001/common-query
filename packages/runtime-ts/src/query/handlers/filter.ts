import { isDataObject } from "../../document/index.js";
import type { EvaluationContext } from "./context.js";

/** Keep matching items in their original order. */
export function evaluateFilter(
  argument: unknown,
  { scope, location, evaluate }: EvaluationContext,
): unknown {
  if (
    !isDataObject(argument) ||
    !Object.hasOwn(argument, "items") ||
    !Object.hasOwn(argument, "where")
  ) {
    throw new Error(`${location}: $filter requires items and where`);
  }
  const items = evaluate(argument.items, scope, `${location}.$filter.items`);
  if (items === undefined) return undefined;
  if (!Array.isArray(items))
    throw new Error(`${location}: $filter expects a list`);
  return items.filter((item, index) => {
    const path = `${location}.$filter.where[${index}]`;
    const matches = evaluate(argument.where, item, path);
    if (matches === undefined) return false;
    if (typeof matches !== "boolean")
      throw new Error(`${path}: expected a boolean`);
    return matches;
  });
}
