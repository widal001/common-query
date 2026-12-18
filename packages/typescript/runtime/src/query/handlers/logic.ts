import type { EvaluationContext } from "./context.js";

export function evaluateAnd(
  argument: unknown,
  context: EvaluationContext,
): boolean | undefined {
  return booleanList(argument, context, "$and")?.every((item) => item);
}

export function evaluateOr(
  argument: unknown,
  context: EvaluationContext,
): boolean | undefined {
  return booleanList(argument, context, "$or")?.some((item) => item);
}

export function evaluateNot(
  argument: unknown,
  { scope, location, evaluate }: EvaluationContext,
): boolean {
  const value = evaluate(argument, scope, `${location}.$not`);
  if (value === undefined) return true;
  if (typeof value !== "boolean")
    throw new Error(`${location}: $not expects a boolean`);
  return !value;
}

function booleanList(
  argument: unknown,
  { scope, location, evaluate }: EvaluationContext,
  word: string,
): boolean[] | undefined {
  const values = evaluate(argument, scope, `${location}.${word}`);
  if (values === undefined) return undefined;
  if (
    !Array.isArray(values) ||
    values.some((item) => item !== undefined && typeof item !== "boolean")
  ) {
    throw new Error(`${location}: ${word} expects a list of booleans`);
  }
  return values.map((item) => item === true);
}
