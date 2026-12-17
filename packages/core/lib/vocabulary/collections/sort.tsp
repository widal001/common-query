using CommonQuery.Semantics;

namespace CommonQuery.Vocabulary;

/** Sort by one or more keys in priority order. Null and missing keys tie for last in either direction. Equal rows retain their original order. */
@expression(#{
  category: Category.collections,
  result: ResultShape.array,
  example: "evaluation/valid/array/array/sort-rows",
})
model Sort {
  $sort: SortArguments;
}

model SortArguments {
  /** The array to sort. */
  @evaluation(#{
    expected: OperandShape.list,
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  items: ListExpression;

  /** A nonempty list of criteria. Each value expression must produce a number or string for present, non-null keys. Each criterion has an optional order (asc or desc). Omit by to sort the items themselves in ascending order. */
  @evaluation(#{
    scope: EvaluationScope.item,
    strategy: EvaluationStrategy.perItem,
  })
  @minItems(1)
  by?: SortCriterion[];
}

model SortCriterion {
  value: SortKeyExpression;
  order?: "asc" | "desc";
}

union SortKeyExpression {
  NumberExpression,
  StringExpression,
  null,
  LiteralOf<null>,
}
