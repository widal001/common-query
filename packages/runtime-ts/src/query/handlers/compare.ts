import { isDataObject } from "../../document/index.js";
import { order } from "../order.js";
import type { EvaluationContext } from "./context.js";

export function evaluateCompare(
  argument: unknown,
  { scope, location, evaluate }: EvaluationContext,
): boolean {
  if (
    !isDataObject(argument) ||
    !Object.hasOwn(argument, "value") ||
    !Object.hasOwn(argument, "to")
  ) {
    throw new Error(`${location}: $compare requires value, op, and to`);
  }
  const left = evaluate(argument.value, scope, `${location}.$compare.value`);
  const right = evaluate(argument.to, scope, `${location}.$compare.to`);
  switch (argument.op) {
    case "=":
      return left !== undefined && right !== undefined && equal(left, right);
    case "!=":
      return left !== undefined && right !== undefined && !equal(left, right);
    case "in":
      if (right === undefined || left === undefined) return false;
      if (Array.isArray(right)) return right.some((item) => equal(left, item));
      break;
    case "contains":
      if (left === undefined || right === undefined) return false;
      if (Array.isArray(left)) return left.some((item) => equal(item, right));
      break;
    case "<":
    case "<=":
    case ">":
    case ">=": {
      if (left == null || right == null) return false;
      if (
        (typeof left === "number" && typeof right === "number") ||
        (typeof left === "string" && typeof right === "string")
      ) {
        const result = order(left, right);
        switch (argument.op) {
          case "<":
            return result < 0;
          case "<=":
            return result <= 0;
          case ">":
            return result > 0;
          default:
            return result >= 0;
        }
      }
    }
  }
  throw new Error(`${location}: invalid $compare operator or operand types`);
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
