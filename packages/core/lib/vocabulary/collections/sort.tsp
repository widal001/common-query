using CommonQuery.Semantics;

namespace CommonQuery.Vocabulary;

/** Order an array by a key. Equal keys keep their original order. */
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
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  items: Expression;

  /** Compute a sort key for each item. Omit to use the item itself. */
  @evaluation(#{
    scope: EvaluationScope.item,
    strategy: EvaluationStrategy.perItem,
  })
  by?: Expression;

  /** Use asc for ascending order (default) or desc for descending order. */
  @evaluation(#{
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.literal,
  })
  order?: "asc" | "desc";
}
