using CommonQuery.Semantics;

namespace CommonQuery.Vocabulary;

/** Apply a registered transform to a value. */
@expression(#{
  category: Category.values,
  result: ResultShape.value,
  example: "evaluation/valid/string/string/trim-whitespace",
})
model Transform {
  $transform: TransformArguments;
}

model TransformArguments {
  /** The name registered by the application. */
  @evaluation(#{
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.literal,
  })
  @minLength(1)
  name: string;

  /** Input to the transform. A missing value skips the call. */
  @evaluation(#{
    expected: OperandShape.transformInput,
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  value: Expression;

  /** Options passed to the transform as literal JSON. */
  @evaluation(#{
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.literal,
  })
  params?: Record<unknown>;
}
