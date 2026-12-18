using CommonQuery.Semantics;

namespace CommonQuery.Vocabulary;

/** Invert a boolean value. A missing operand counts as false. */
@expression(#{
  category: Category.logic,
  result: ResultShape.boolean,
  example: "evaluation/valid/boolean/boolean/invert-flag",
})
model Not {
  /** An expression that returns true or false. */
  @evaluation(#{
    expected: OperandShape.boolean,
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  $not: BooleanExpression;
}
