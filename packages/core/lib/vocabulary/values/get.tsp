using CommonQuery.Semantics;

namespace CommonQuery.Vocabulary;

/** Read a path from the current value. Use $$INPUT for the original input, $$CURRENT for the current item and $$INDEX for its zero-based index. Scopes apply only at the start of a path. */
@expression(#{
  category: Category.values,
  result: ResultShape.value,
  missingInput: MissingBehavior.propagate,
  example: "evaluation/valid/object/number/read-count",
})
model Get {
  /** A nonempty path such as quantity or items[0].sku. */
  @evaluation(#{
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.literal,
  })
  @minLength(1)
  $get: string;
}
