using CommonQuery.Semantics;

namespace CommonQuery.Vocabulary;

/** Choose a branch based on a condition. A blank condition produces no value. */
@expression(#{
  category: Category.logic,
  result: ResultShape.value,
  example: "evaluation/valid/boolean/string/select-status-label",
})
model When {
  $when: WhenArguments;
}

model WhenArguments {
  /** A boolean expression. */
  @evaluation(#{
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  condition: Expression;

  /** Evaluate only when the condition is true. */
  @evaluation(#{
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.selectedBranch,
  })
  then: Expression;

  /** Evaluate only when false. Omit to produce no value. */
  @evaluation(#{
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.selectedBranch,
  })
  `else`?: Expression;
}
