using CommonQuery.Semantics;

namespace CommonQuery.Vocabulary;

/** Add numbers in a list, skipping null entries. */
@expression(#{
  category: Category.arithmetic,
  result: ResultShape.number,
  example: "evaluation/valid/array/number/sum-numbers",
})
model Sum {
  /** An expression producing an array of numbers. */
  @evaluation(#{
    expected: OperandShape.numericList,
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  $sum: NumericListExpression;
}
