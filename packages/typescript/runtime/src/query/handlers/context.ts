import type { Transforms } from "../transform.js";

export interface EvaluationContext {
  scope: unknown;
  root: unknown;
  transforms: Transforms;
  location: string;
  evaluate(expression: unknown, scope: unknown, location: string): unknown;
}

export type KeywordHandler = (
  argument: unknown,
  context: EvaluationContext,
) => unknown;
