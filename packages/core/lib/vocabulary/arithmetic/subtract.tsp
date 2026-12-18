using CommonQuery.Semantics;

namespace CommonQuery.Vocabulary;

/** Subtract each amount from a starting value. An empty list leaves it unchanged. Missing deductions are skipped; a missing starting value omits the result. Null operands return null. */
@expression(#{
  category: Category.arithmetic,
  result: ResultShape.number,
  example: "evaluation/valid/object/number/remaining-balance",
})
model Subtract {
  $subtract: SubtractArguments;
}

model SubtractArguments {
  /** The starting number. */
  @evaluation(#{
    expected: OperandShape.numericValue,
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  value: NumericExpression;
  /** One amount or a list of amounts to deduct. */
  @evaluation(#{
    expected: OperandShape.numericOrList,
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  minus: NumericOrListExpression;
}
