namespace CommonQuery.Vocabulary;

model Divide {
  $divide: DivideArguments;
}

model DivideArguments {
  dividend: Expression;
  divisor: Expression;
}
