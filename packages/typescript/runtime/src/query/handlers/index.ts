import { evaluateCount, evaluateMultiply, evaluateSum } from "./aggregate.js";
import { evaluateCompare } from "./compare.js";
import { evaluateFilter } from "./filter.js";
import { evaluateAnd, evaluateNot, evaluateOr } from "./logic.js";
import { evaluateRound } from "./round.js";
import { evaluateSort } from "./sort.js";
import { evaluateTransform } from "./transform.js";
import { evaluateConst } from "./const.js";
import { evaluateEach } from "./each.js";
import { evaluateExists } from "./exists.js";
import { evaluateField } from "./field.js";
import { evaluateWhen } from "./when.js";
import type { KeywordHandler } from "./context.js";

export const handlers = new Map<string, KeywordHandler>([
  ["$const", evaluateConst],
  ["$each", evaluateEach],
  ["$exists", evaluateExists],
  ["$field", evaluateField],
  ["$when", evaluateWhen],
  ["$and", evaluateAnd],
  ["$compare", evaluateCompare],
  ["$count", evaluateCount],
  ["$filter", evaluateFilter],
  ["$multiply", evaluateMultiply],
  ["$not", evaluateNot],
  ["$or", evaluateOr],
  ["$round", evaluateRound],
  ["$sort", evaluateSort],
  ["$sum", evaluateSum],
  ["$transform", evaluateTransform],
]);
