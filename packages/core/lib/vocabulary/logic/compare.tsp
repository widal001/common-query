using CommonQuery.Semantics;

namespace CommonQuery.Vocabulary;

alias Comparison = "=" | "!=" | "<" | "<=" | ">" | ">=" | "in" | "contains";

/** Compare two values for equality, ordering or membership. */
@expression(#{
  category: Category.logic,
  result: ResultShape.boolean,
  example: "evaluation/valid/object/boolean/check-reorder-threshold",
})
model Compare {
  $compare: CompareArguments;
}

model CompareArguments {
  /** Left operand. */
  @evaluation(#{
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  value: Expression;

  /** Use =, !=, <, <=, >, >=, in or contains. */
  @evaluation(#{
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.literal,
  })
  `op`: Comparison;

  /** Right operand. For in, supply an array. */
  @evaluation(#{
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  to: Expression;
}
