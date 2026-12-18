import { evaluateDivide, evaluateSubtract } from "./arithmetic.js";
import { evaluateCount, evaluateMultiply, evaluateSum } from "./aggregate.js";
import { evaluateLookup } from "./lookup.js";
import { evaluateIs } from "./is.js";
import { evaluateFilter } from "./filter.js";
import { evaluateAnd, evaluateNot, evaluateOr } from "./logic.js";
import { evaluateRound } from "./round.js";
import { evaluateSort } from "./sort.js";
import { evaluateTransform } from "./transform.js";
import { evaluateLiteral } from "./literal.js";
import { evaluateEach } from "./each.js";
import { evaluateExists } from "./exists.js";
import { evaluateGet } from "./get.js";
import { evaluateIf } from "./if.js";
import type { KeywordHandler } from "./context.js";

export const handlers = new Map<string, KeywordHandler>([
  ["$literal", evaluateLiteral],
  ["$each", evaluateEach],
  ["$exists", evaluateExists],
  ["$get", evaluateGet],
  ["$if", evaluateIf],
  ["$and", evaluateAnd],
  ["$is", evaluateIs],
  ["$lookup", evaluateLookup],
  ["$count", evaluateCount],
  ["$filter", evaluateFilter],
  ["$multiply", evaluateMultiply],
  ["$not", evaluateNot],
  ["$or", evaluateOr],
  ["$divide", evaluateDivide],
  ["$subtract", evaluateSubtract],
  ["$round", evaluateRound],
  ["$sort", evaluateSort],
  ["$sum", evaluateSum],
  ["$transform", evaluateTransform],
]);
