using CommonQuery.Semantics;

namespace CommonQuery.Vocabulary;

/** Multiply numbers together. A missing factor produces no value. Otherwise, a null factor returns null. */
@expression(#{
  category: Category.arithmetic,
  result: ResultShape.number,
  example: "evaluation/valid/number/number/convert-kilograms-to-grams",
})
model Multiply {
  /** Supply a list of factors directly or use an expression that returns a list of numbers. Decimal strings are accepted. */
  @evaluation(#{
    expected: OperandShape.numericList,
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  $multiply: NumericListExpression;
}
