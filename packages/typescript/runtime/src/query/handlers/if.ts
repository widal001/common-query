import { isDataObject } from "../value.js";
import type { EvaluationContext } from "./context.js";

/** Evaluate only the selected branch. */
export function evaluateIf(
  argument: unknown,
  { scope, location, evaluate }: EvaluationContext,
): unknown {
  if (
    !isDataObject(argument) ||
    !Object.hasOwn(argument, "condition") ||
    !Object.hasOwn(argument, "then")
  ) {
    throw new Error(`${location}: invalid or unsupported word $if`);
  }
  const childLocation = `${location}.$if`;
  const condition = evaluate(argument.condition, scope, childLocation);

  if (condition === undefined) return undefined;
  if (typeof condition !== "boolean") {
    throw new Error(`${location}: expected a boolean condition`);
  }
  return evaluate(
    condition ? argument.then : argument.else,
    scope,
    childLocation,
  );
}
