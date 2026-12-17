namespace CommonQuery.Vocabulary;

model Subtract {
  $subtract: SubtractArguments;
}

model SubtractArguments {
  from: Expression;
  amounts: Expression[];
}
