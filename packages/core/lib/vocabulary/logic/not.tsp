using CommonQuery.Semantics;

namespace CommonQuery.Vocabulary;

/** Invert a boolean value. */
@expression(#{
  category: Category.logic,
  result: ResultShape.boolean,
  example: "evaluation/valid/boolean/boolean/invert-flag",
})
model Not {
  /** An expression that returns true or false. */
  @evaluation(#{
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  $not: Expression;
}
