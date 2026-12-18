namespace CommonQuery.Vocabulary;

/** The input, selected branch or registered transform determines the result. */
union DynamicExpression {
  Get,
  If,
  Lookup,
  Transform,
}

/** The payload is opaque data. Nested keywords are never evaluated. */
alias LiteralOf<Value> = { $literal: Value };

union BooleanExpression {
  boolean,
  LiteralOf<boolean>,
  And,
  Or,
  Not,
  Is,
  Exists,
  DynamicExpression,
}

/** Comparisons distinguish JSON numbers from numeric strings by default. */
union ComputedNumber {
  Count,
  Sum,
  Subtract,
  Multiply,
  Divide,
  Round,
  DynamicExpression,
}

union NumberExpression {
  numeric,
  LiteralOf<numeric>,
  ComputedNumber,
}

union IntegerExpression {
  int32,
  LiteralOf<int32>,
  ComputedNumber,
}

union StringExpression {
  string,
  LiteralOf<string>,
  DynamicExpression,
}

@pattern("^[+-]?[0-9]+(?:[.][0-9]+)?(?:[eE][+-]?[0-9]+)?$")
scalar DecimalString extends string;

/** Arithmetic also accepts decimal strings and propagates null. */
union NumericExpression {
  NumberExpression,
  DecimalString,
  null,
  LiteralOf<DecimalString | null>,
}

union ComputedList {
  Each,
  Filter,
  Sort,
  DynamicExpression,
}

/** An expression that produces a JSON object. */
union ObjectExpression {
  Structure,
  LiteralOf<Record<unknown>>,
  DynamicExpression,
}

union ListExpression {
  Expression[],
  LiteralOf<unknown[]>,
  ComputedList,
}

union BooleanListExpression {
  BooleanExpression[],
  LiteralOf<boolean[]>,
  ComputedList,
}

union NumericListExpression {
  NumericExpression[],
  LiteralOf<(numeric | DecimalString | null)[]>,
  ComputedList,
}

union NumericOrListExpression {
  NumericExpression,
  NumericListExpression,
}
