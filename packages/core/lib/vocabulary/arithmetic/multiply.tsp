using CommonQuery.Semantics;

namespace CommonQuery.Vocabulary;

/** Multiply numbers together. A blank factor produces no value. */
@expression(#{
  category: Category.arithmetic,
  result: ResultShape.number,
  example: "evaluation/valid/number/number/convert-kilograms-to-grams",
})
model Multiply {
  /** A list of expressions that supply the factors. */
  @evaluation(#{
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  $multiply: Expression[];
}
