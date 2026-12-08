import { isBlank } from "../blank.js";
import { decimal, reduceDecimal } from "../decimal.js";
import type { EvaluationContext } from "./context.js";

export function evaluateCount(
  argument: unknown,
  context: EvaluationContext,
): number {
  return list(argument, context, "$count").length;
}

export function evaluateSum(
  argument: unknown,
  context: EvaluationContext,
): number {
  return reduceDecimal(
    list(argument, context, "$sum")
      .filter((item) => !isBlank(item))
      .map((v) => decimal(v, context.location)),
    "sum",
  );
}

export function evaluateMultiply(
  argument: unknown,
  context: EvaluationContext,
): number | undefined {
  const values = list(argument, context, "$multiply");
  if (values.some(isBlank)) return undefined;
  return reduceDecimal(
    values.map((v) => decimal(v, context.location)),
    "product",
  );
}

function list(
  argument: unknown,
  { scope, location, evaluate }: EvaluationContext,
  word: string,
): unknown[] {
  const values = evaluate(argument, scope, `${location}.${word}`);
  if (!Array.isArray(values))
    throw new Error(`${location}: ${word} expects a list`);
  return values;
}
