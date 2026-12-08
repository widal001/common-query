import { isDataObject } from "../../document/index.js";
import { isBlank } from "../blank.js";
import type { EvaluationContext } from "./context.js";

/** Evaluate the list in the enclosing scope, then evaluate the map in each item's scope. */
export function evaluateEach(
  argument: unknown,
  { scope, location, evaluate }: EvaluationContext,
): unknown {
  if (!isDataObject(argument) || !Object.hasOwn(argument, "items")) {
    throw new Error(`${location}: invalid or unsupported word $each`);
  }
  const items = evaluate(argument.items, scope, `${location}.$each`);
  if (!Array.isArray(items) && isBlank(items)) return undefined;
  if (!Array.isArray(items)) {
    throw new Error(`${location}: expected a list`);
  }
  if (!Object.hasOwn(argument, "map")) return items;

  // Retain the position of missing results in the output list.
  return items.map(
    (item, index) =>
      evaluate(argument.map, item, `${location}[${index}]`) ?? null,
  );
}
