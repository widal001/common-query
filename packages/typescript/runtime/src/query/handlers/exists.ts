import type { EvaluationContext } from "./context.js";

export function evaluateExists(
  argument: unknown,
  { scope, location, evaluate }: EvaluationContext,
): boolean {
  return evaluate(argument, scope, `${location}.$exists`) !== undefined;
}
