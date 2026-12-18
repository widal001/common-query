using CommonQuery.Semantics;

namespace CommonQuery.Vocabulary;

/** Check whether every entry in a list is true. Missing entries count as false. An empty list returns true. */
@expression(#{
  category: Category.logic,
  result: ResultShape.boolean,
  example: "evaluation/valid/array/boolean/check-all-rows",
})
model And {
  /** An expression producing an array of booleans. */
  @evaluation(#{
    expected: OperandShape.booleanList,
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  $and: BooleanListExpression;
}
