namespace CommonQuery.Vocabulary;

alias Comparison = "=" | "!=" | "<" | "<=" | ">" | ">=" | "in" | "contains";

model Compare {
  $compare: CompareArguments;
}

model CompareArguments {
  value: Expression;
  `op`: Comparison;
  to: Expression;
}
