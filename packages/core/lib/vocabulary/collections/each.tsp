using CommonQuery.Semantics;

namespace CommonQuery.Vocabulary;

/** Map each item in an array in input order. Empty arrays stay empty. */
@expression(#{
  category: Category.collections,
  result: ResultShape.array,
  missingInput: MissingBehavior.propagate,
  preservesOrder: true,
  example: "evaluation/valid/array/array/pluck-field-values",
})
model Each {
  $each: EachArguments;
}

model EachArguments {
  /** Evaluate the source array in the enclosing scope. */
  @evaluation(#{
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  items: Expression;

  /** Evaluate once per item. Omit to keep the original items. */
  @evaluation(#{
    scope: EvaluationScope.item,
    strategy: EvaluationStrategy.perItem,
  })
  map?: Expression;
}
