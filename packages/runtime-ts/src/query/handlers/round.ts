import { isDataObject } from "../../document/index.js";
import { isBlank } from "../blank.js";
import { decimal, roundDecimal } from "../decimal.js";
import type { EvaluationContext } from "./context.js";

export function evaluateRound(
  argument: unknown,
  { scope, location, evaluate }: EvaluationContext,
): number | undefined {
  if (!isDataObject(argument) || !Object.hasOwn(argument, "value"))
    throw new Error(`${location}: $round requires value`);
  const value = evaluate(argument.value, scope, `${location}.$round.value`);
  if (isBlank(value)) return undefined;
  const places = Object.hasOwn(argument, "places")
    ? evaluate(argument.places, scope, `${location}.$round.places`)
    : 0;
  if (
    typeof places !== "number" ||
    !Number.isInteger(places) ||
    Math.abs(places) > 308
  ) {
    throw new Error(`${location}: invalid decimal places`);
  }
  return roundDecimal(decimal(value, location), places);
}
