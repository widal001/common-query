using CommonQuery.Semantics;

namespace CommonQuery.Vocabulary;

/** Read a path from the current value. Use $$ROOT to start at the original input. */
@expression(#{
  category: Category.values,
  result: ResultShape.value,
  missingInput: MissingBehavior.propagate,
  example: "evaluation/valid/object/number/read-count",
})
model Field {
  /** A nonempty path such as quantity or items[0].sku. */
  @evaluation(#{
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.literal,
  })
  @minLength(1)
  $field: string;
}
