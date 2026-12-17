namespace CommonQuery.Vocabulary;

model Match {
  $match: MatchArguments;
}

model MatchArguments {
  value: Expression;
  case: Record<Expression>;
  default?: Expression;
}
