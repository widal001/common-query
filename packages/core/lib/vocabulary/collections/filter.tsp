using CommonQuery.Semantics;

namespace CommonQuery.Vocabulary;

/** Keep items that satisfy a condition in their original order. */
@expression(#{
  category: Category.collections,
  result: ResultShape.array,
  example: "evaluation/valid/array/array/filter-rows",
})
model Filter {
  $filter: FilterArguments;
}

model FilterArguments {
  /** The array to filter. */
  @evaluation(#{
    expected: OperandShape.list,
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  items: ListExpression;

  /** Return true to keep the current item. A missing predicate excludes it. */
  @evaluation(#{
    expected: OperandShape.boolean,
    scope: EvaluationScope.item,
    strategy: EvaluationStrategy.perItem,
  })
  where: BooleanExpression;
}
