namespace CommonQuery.Vocabulary;

model When {
  $when: WhenArguments;
}

model WhenArguments {
  condition: Expression;
  then: Expression;
  `else`?: Expression;
}
