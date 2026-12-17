using CommonQuery.Semantics;

namespace CommonQuery.Vocabulary;

/** Round a number to a specified precision using half-up rounding. */
@expression(#{
  category: Category.arithmetic,
  result: ResultShape.number,
  example: "evaluation/valid/number/number/round-decimal",
})
model Round {
  $round: RoundArguments;
}

model RoundArguments {
  /** The number to round. */
  @evaluation(#{
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  value: Expression;

  /** Number of decimal places. Defaults to zero. */
  @evaluation(#{
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.literal,
  })
  places?: int32;
}
