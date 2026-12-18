import { isDataObject, normalizeJson } from "../value.js";
import type { EvaluationContext } from "./context.js";

/** Evaluate a value, then call the named transform with literal options. */
export function evaluateTransform(
  argument: unknown,
  { scope, location, evaluate, transforms }: EvaluationContext,
): unknown {
  if (
    !isDataObject(argument) ||
    typeof argument.name !== "string" ||
    !Object.hasOwn(argument, "value") ||
    (Object.hasOwn(argument, "params") && !isDataObject(argument.params))
  ) {
    throw new Error(`${location}: invalid $transform arguments`);
  }
  if (!Object.hasOwn(transforms, argument.name))
    throw new Error(`${location}: unknown transform ${argument.name}`);
  const value = evaluate(argument.value, scope, `${location}.$transform.value`);
  if (value === undefined) return undefined;
  try {
    return transforms[argument.name](
      normalizeJson(value),
      (argument.params ?? {}) as Record<string, unknown>,
    );
  } catch (error) {
    throw new Error(
      `${location}: transform ${argument.name} failed${error instanceof Error ? `: ${error.message}` : ""}`,
      {
        cause: error,
      },
    );
  }
}
