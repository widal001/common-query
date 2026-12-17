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
    expected: OperandShape.list,
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  items: ListExpression;

  /** Evaluate once per item. Omit to keep the original items. */
  @evaluation(#{
    expected: OperandShape.anyValue,
    scope: EvaluationScope.item,
    strategy: EvaluationStrategy.perItem,
  })
  `return`?: Expression;
}
