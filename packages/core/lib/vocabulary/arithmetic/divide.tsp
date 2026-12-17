using CommonQuery.Semantics;

namespace CommonQuery.Vocabulary;

/** Divide one number by another. A zero divisor raises an error. Missing operands omit the result. Null operands return null. */
@expression(#{
  category: Category.arithmetic,
  result: ResultShape.number,
  example: "evaluation/valid/object/number/unit-price",
})
model Divide {
  $divide: DivideArguments;
}

model DivideArguments {
  /** The number to divide. */
  @evaluation(#{
    expected: OperandShape.numericValue,
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  value: NumericExpression;
  /** The nonzero number to divide by. */
  @evaluation(#{
    expected: OperandShape.numericValue,
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  by: NumericExpression;
}
