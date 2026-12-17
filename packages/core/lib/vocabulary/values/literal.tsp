using CommonQuery.Semantics;

namespace CommonQuery.Vocabulary;

/** Return literal JSON without evaluating nested expressions. */
@expression(#{
  category: Category.values,
  result: ResultShape.value,
  example: "evaluation/valid/string/string/fixed-label",
})
model Literal {
  /** Any JSON value, including objects with dollar-prefixed keys. */
  @evaluation(#{
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.literal,
  })
  $literal: unknown;
}
