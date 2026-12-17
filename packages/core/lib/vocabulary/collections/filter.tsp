namespace CommonQuery.Vocabulary;

model Filter {
  $filter: FilterArguments;
}

model FilterArguments {
  items: Expression;
  where: Expression;
}
