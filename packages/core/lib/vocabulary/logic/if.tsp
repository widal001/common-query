using CommonQuery.Semantics;

namespace CommonQuery.Vocabulary;

/** Choose a branch based on a condition. A missing condition selects the else branch. */
@expression(#{
  category: Category.logic,
  result: ResultShape.value,
  example: "evaluation/valid/boolean/string/select-status-label",
})
model If {
  $if: IfArguments;
}

model IfArguments {
  /** A boolean expression. */
  @evaluation(#{
    expected: OperandShape.boolean,
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  condition: BooleanExpression;

  /** Evaluate only when the condition is true. */
  @evaluation(#{
    expected: OperandShape.anyValue,
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.selectedBranch,
  })
  then: Expression;

  /** Evaluate only when false. Omit to produce no value. */
  @evaluation(#{
    expected: OperandShape.anyValue,
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.selectedBranch,
  })
  `else`?: Expression;
}
