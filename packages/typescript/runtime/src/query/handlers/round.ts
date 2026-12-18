import { isDataObject } from "../value.js";
import { decimal, roundDecimal } from "../decimal.js";
import type { EvaluationContext } from "./context.js";

export function evaluateRound(
  argument: unknown,
  { scope, location, evaluate }: EvaluationContext,
): number | null | undefined {
  if (!isDataObject(argument) || !Object.hasOwn(argument, "value"))
    throw new Error(`${location}: $round requires value`);
  const value = evaluate(argument.value, scope, `${location}.$round.value`);
  if (value == null) return value;
  const digits = evaluate(argument.places, scope, `${location}.$round.places`);
  const places = digits === undefined ? 0 : digits;
  if (
    typeof places !== "number" ||
    !Number.isInteger(places) ||
    Math.abs(places) > 308
  ) {
    throw new Error(`${location}: invalid decimal places`);
  }
  return roundDecimal(decimal(value, location), places);
}
