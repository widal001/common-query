namespace CommonQuery.Vocabulary;

/** A versioned query file with one expression and optional declarations. */
model Query {
  ...Record<unknown>;
  commonQueryVersion: CommonQueryVersion;
  query: Expression;
  metadata?: Record<unknown>;
  requires?: Requirements;
}

@pattern("^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(?:-(?:0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*)(?:\\.(?:0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*))*)?(?:\\+[0-9A-Za-z-]+(?:\\.[0-9A-Za-z-]+)*)?(?![\\s\\S])")
scalar CommonQueryVersion extends string;

model Requirements {
  features?: string[];
  transforms?: Record<TransformContract>;
}

model TransformContract {
  value: SchemaDeclaration;
  params?: Record<SchemaDeclaration>;
}

alias SchemaDeclaration = Record<unknown> | boolean;

/** A structure has target field names as keys and expressions as values. */
model Structure is Record<Expression>;

/** A CommonQuery expression in its serialized representation. */
union Expression {
  string,
  numeric,
  boolean,
  null,
  Expression[],
  Structure,
  Field,
  Const,
  Position,
  Compare,
  Exists,
  And,
  Or,
  Not,
  When,
  Match,
  Sum,
  Subtract,
  Multiply,
  Divide,
  Round,
  Count,
  Each,
  Filter,
  Sort,
  Transform,
}

alias Comparison = "=" | "!=" | "<" | "<=" | ">" | ">=" | "in" | "contains";
alias PositionEncoding = "number" | "letter" | "roman";

model Field {
  @minLength(1)
  $field: string;
}

model Const {
  $const: unknown;
}
model Position {
  $position: PositionArguments;
}
model Compare {
  $compare: CompareArguments;
}
model Exists {
  $exists: Expression;
}
model And {
  $and: Expression;
}
model Or {
  $or: Expression;
}
model Not {
  $not: Expression;
}
model When {
  $when: WhenArguments;
}
model Match {
  $match: MatchArguments;
}
model Sum {
  $sum: Expression;
}
model Subtract {
  $subtract: SubtractArguments;
}
model Multiply {
  $multiply: Expression[];
}
model Divide {
  $divide: DivideArguments;
}
model Round {
  $round: RoundArguments;
}
model Count {
  $count: Expression;
}
model Each {
  $each: EachArguments;
}
model Filter {
  $filter: FilterArguments;
}
model Sort {
  $sort: SortArguments;
}
model Transform {
  $transform: TransformArguments;
}

model PositionArguments {
  start?: int32;
  step?: int32;
  format?: PositionEncoding;
}

model CompareArguments {
  value: Expression;
  `op`: Comparison;
  to: Expression;
}

model WhenArguments {
  condition: Expression;
  then: Expression;
  `else`?: Expression;
}

model MatchArguments {
  value: Expression;
  case: Record<Expression>;
  default?: Expression;
}

model SubtractArguments {
  from: Expression;
  amounts: Expression[];
}

model DivideArguments {
  dividend: Expression;
  divisor: Expression;
}

model RoundArguments {
  value: Expression;
  places?: int32;
}

model EachArguments {
  items: Expression;
  map?: Expression;
}

model FilterArguments {
  items: Expression;
  where: Expression;
}

model SortArguments {
  items: Expression;
  by?: Expression;
  order?: "asc" | "desc";
}

model TransformArguments {
  @minLength(1)
  name: string;

  value: Expression;
  params?: Record<unknown>;
}
