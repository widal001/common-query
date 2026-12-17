using CommonQuery.Semantics;

namespace CommonQuery.Vocabulary;

/** Check whether a value is present. Null and empty values count as present. */
@expression(#{
  category: Category.logic,
  result: ResultShape.boolean,
  example: "evaluation/valid/object/boolean/has-label",
})
model Exists {
  /** The expression to check for a missing result. */
  @evaluation(#{
    expected: OperandShape.anyValue,
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  $exists: Expression;
}
