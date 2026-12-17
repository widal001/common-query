namespace CommonQuery.Vocabulary;

model Transform {
  $transform: TransformArguments;
}

model TransformArguments {
  @minLength(1)
  name: string;

  value: Expression;
  params?: Record<unknown>;
}
