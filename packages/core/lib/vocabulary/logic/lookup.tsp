using CommonQuery.Semantics;

namespace CommonQuery.Vocabulary;

/** Read one exact string key from a dictionary produced by an expression. */
@expression(#{
  category: Category.values,
  result: ResultShape.value,
  example: "evaluation/valid/object/string/lookup-label",
})
model Lookup {
  $lookup: LookupArguments;
}

model LookupArguments {
  /** The string key to look up, evaluated in the enclosing scope. */
  @evaluation(#{
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  value: StringExpression;

  /** An expression that produces the dictionary, evaluated in the enclosing scope. */
  @evaluation(#{
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  `in`: ObjectExpression;

  /** Evaluated only when the lookup has no result. Omit for a missing result. */
  @evaluation(#{
    expected: OperandShape.anyValue,
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.selectedBranch,
  })
  `else`?: Expression;
}
