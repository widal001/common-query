namespace CommonQuery.Vocabulary;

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
  Get,
  Literal,
  Position,
  Is,
  Exists,
  And,
  Or,
  Not,
  If,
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
