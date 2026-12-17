import type { EvaluationContext } from "./context.js";

export function evaluateAnd(
  argument: unknown,
  context: EvaluationContext,
): boolean {
  return booleanList(argument, context, "$and").every((item) => item);
}

export function evaluateOr(
  argument: unknown,
  context: EvaluationContext,
): boolean {
  return booleanList(argument, context, "$or").some((item) => item);
}

export function evaluateNot(
  argument: unknown,
  { scope, location, evaluate }: EvaluationContext,
): boolean {
  const value = evaluate(argument, scope, `${location}.$not`);
  if (typeof value !== "boolean")
    throw new Error(`${location}: $not expects a boolean`);
  return !value;
}

function booleanList(
  argument: unknown,
  { scope, location, evaluate }: EvaluationContext,
  word: string,
): boolean[] {
  const values = evaluate(argument, scope, `${location}.${word}`);
  if (
    !Array.isArray(values) ||
    values.some((item) => typeof item !== "boolean")
  ) {
    throw new Error(`${location}: ${word} expects a list of booleans`);
  }
  return values;
}
