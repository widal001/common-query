namespace CommonQuery.Vocabulary;

model Sort {
  $sort: SortArguments;
}

model SortArguments {
  items: Expression;
  by?: Expression;
  order?: "asc" | "desc";
}
