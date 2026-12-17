import type { Transforms } from "../transform.js";

export interface EvaluationContext {
  scope: unknown;
  index?: number;
  root: unknown;
  transforms: Transforms;
  location: string;
  evaluate(
    expression: unknown,
    scope: unknown,
    location: string,
    index?: number,
  ): unknown;
}

export type KeywordHandler = (
  argument: unknown,
  context: EvaluationContext,
) => unknown;
