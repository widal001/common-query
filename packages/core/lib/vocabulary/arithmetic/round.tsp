namespace CommonQuery.Vocabulary;

model Round {
  $round: RoundArguments;
}

model RoundArguments {
  value: Expression;
  places?: int32;
}
