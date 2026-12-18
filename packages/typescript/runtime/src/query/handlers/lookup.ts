import { isDataObject } from "../value.js";
import type { EvaluationContext } from "./context.js";

/** Read one exact dictionary key and evaluate the fallback only if absent. */
export function evaluateLookup(
  argument: unknown,
  { scope, location, evaluate }: EvaluationContext,
): unknown {
  if (
    !isDataObject(argument) ||
    !Object.hasOwn(argument, "value") ||
    !Object.hasOwn(argument, "in")
  )
    throw new Error(`${location}: $lookup requires value and in`);
  const key = evaluate(argument.value, scope, `${location}.$lookup.value`);
  const table = evaluate(argument.in, scope, `${location}.$lookup.in`);
  if (key !== undefined && typeof key !== "string")
    throw new Error(`${location}: $lookup expects a string key`);
  if (table !== undefined && !isDataObject(table))
    throw new Error(`${location}: $lookup expects a dictionary`);
  if (
    typeof key === "string" &&
    isDataObject(table) &&
    Object.hasOwn(table, key)
  ) {
    const result = table[key];
    if (result !== undefined) return result;
  }
  return evaluate(argument.else, scope, `${location}.$lookup.else`);
}
