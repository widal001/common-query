import { normalizeJson } from "./value.js";
import { evaluate } from "./evaluate.js";
import { prepareQuery } from "./prepare.js";
import type { Transforms } from "./transform.js";

export type EvaluationResult =
  { present: false } | { present: true; value: unknown };

/** Evaluate one decoded query against a decoded input value. */
export function evaluateQuery(
  query: unknown,
  input: unknown,
  transforms: Transforms = {},
): EvaluationResult {
  const prepared = prepareQuery(query, transforms);
  const value = evaluate(
    prepared.expression,
    input,
    "$",
    input,
    prepared.transforms,
  );
  return value === undefined
    ? { present: false }
    : { present: true, value: normalizeJson(value) };
}
