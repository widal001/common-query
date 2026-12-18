import { compareDecimal, decimal } from "../decimal.js";
import { like } from "../like.js";
import { isDataObject } from "../value.js";
import { order } from "../order.js";
import type { EvaluationContext } from "./context.js";

export function evaluateIs(
  argument: unknown,
  { scope, location, evaluate }: EvaluationContext,
): boolean {
  if (
    !isDataObject(argument) ||
    !Object.hasOwn(argument, "left") ||
    !Object.hasOwn(argument, "right")
  ) {
    throw new Error(`${location}: $is requires left, operator, and right`);
  }
  const left = evaluate(argument.left, scope, `${location}.$is.left`);
  const right = evaluate(argument.right, scope, `${location}.$is.right`);
  if (argument.as !== undefined) {
    if (argument.as !== "decimal" || argument.operator === "like")
      throw new Error(`${location}: invalid comparison interpretation`);
    if (left == null || right == null) return false;
    const a = decimal(left, location);
    const compare = (item: unknown) =>
      compareDecimal(a, decimal(item, location));
    if (argument.operator === "in" && Array.isArray(right))
      return right.some((item) => item != null && compare(item) === 0);
    const result = compare(right);
    switch (argument.operator) {
      case "eq":
        return result === 0;
      case "lt":
        return result < 0;
      case "lte":
        return result <= 0;
      case "gt":
        return result > 0;
      case "gte":
        return result >= 0;
    }
    throw new Error(`${location}: invalid comparison operator`);
  }
  switch (argument.operator) {
    case "eq":
      return left !== undefined && right !== undefined && equal(left, right);
    case "in":
      if (right === undefined || left === undefined) return false;
      if (Array.isArray(right)) return right.some((item) => equal(left, item));
      break;
    case "like":
      if (left == null || right == null) return false;
      if (typeof left === "string" && typeof right === "string")
        return like(left, right);
      break;
    case "lt":
    case "lte":
    case "gt":
    case "gte": {
      if (left == null || right == null) return false;
      if (
        (typeof left === "number" && typeof right === "number") ||
        (typeof left === "string" && typeof right === "string")
      ) {
        const result = order(left, right);
        switch (argument.operator) {
          case "lt":
            return result < 0;
          case "lte":
            return result <= 0;
          case "gt":
            return result > 0;
          default:
            return result >= 0;
        }
      }
    }
  }
  throw new Error(`${location}: invalid $is operator or operand types`);
}

function equal(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b))
    return (
      a.length === b.length && a.every((item, index) => equal(item, b[index]))
    );
  return (
    isDataObject(a) &&
    isDataObject(b) &&
    Object.keys(a).length === Object.keys(b).length &&
    Object.keys(a).every(
      (key) => Object.hasOwn(b, key) && equal(a[key], b[key]),
    )
  );
}
