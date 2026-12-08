import { isDataObject } from "../../document/index.js";
import { isBlank } from "../blank.js";
import type { EvaluationContext } from "./context.js";

/** Evaluate only the selected branch. A blank condition produces no value. */
export function evaluateWhen(
  argument: unknown,
  { scope, location, evaluate }: EvaluationContext,
): unknown {
  if (
    !isDataObject(argument) ||
    !Object.hasOwn(argument, "condition") ||
    !Object.hasOwn(argument, "then")
  ) {
    throw new Error(`${location}: invalid or unsupported word $when`);
  }
  const childLocation = `${location}.$when`;
  const condition = evaluate(argument.condition, scope, childLocation);
  if (isBlank(condition)) return undefined;
  if (typeof condition !== "boolean") {
    throw new Error(`${location}: expected a boolean condition`);
  }
  return evaluate(
    condition ? argument.then : argument.else,
    scope,
    childLocation,
  );
}
