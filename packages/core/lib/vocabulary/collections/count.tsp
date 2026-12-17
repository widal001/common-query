using CommonQuery.Semantics;

namespace CommonQuery.Vocabulary;

/** Count entries in an array, including null and empty values. */
@expression(#{
  category: Category.collections,
  result: ResultShape.number,
  example: "evaluation/valid/object/number/count-nested-items",
})
model Count {
  /** An expression producing an array. */
  @evaluation(#{
    expected: OperandShape.list,
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  $count: ListExpression;
}
