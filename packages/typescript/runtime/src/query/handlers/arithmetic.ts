import { decimal, divide, subtract } from "../decimal.js";
import { isDataObject } from "../value.js";
import type { EvaluationContext } from "./context.js";

export function evaluateDivide(argument: unknown, context: EvaluationContext) {
  const path = context.location + ".$divide";
  const [a, b] = operands(argument, "value", "by", path, context);
  if (a === undefined || b === undefined) return undefined;
  if (a === null || b === null) return null;
  return divide(decimal(a, path), decimal(b, path), path);
}

export function evaluateSubtract(
  argument: unknown,
  context: EvaluationContext,
) {
  const path = context.location + ".$subtract";
  const [start, items] = operands(argument, "value", "minus", path, context);
  const amounts = Array.isArray(items) ? items : [items];
  if (start === undefined || amounts.includes(undefined)) return undefined;
  if (start === null || amounts.includes(null)) return null;
  return subtract(
    decimal(start, path),
    amounts.map((v) => decimal(v, path)),
  );
}

function operands(
  argument: unknown,
  left: string,
  right: string,
  path: string,
  { scope, evaluate }: EvaluationContext,
) {
  if (
    !isDataObject(argument) ||
    !Object.hasOwn(argument, left) ||
    !Object.hasOwn(argument, right) ||
    Object.keys(argument).length !== 2
  )
    throw new Error(path + ": invalid operands");
  return [left, right].map((key) =>
    key === "minus" && Array.isArray(argument[key])
      ? argument[key].map((item, i) =>
          evaluate(item, scope, path + ".minus[" + i + "]"),
        )
      : evaluate(argument[key], scope, path + "." + key),
  );
}
