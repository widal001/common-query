namespace CommonQuery.Vocabulary;

alias PositionEncoding = "number" | "letter" | "roman";

model Position {
  $position: PositionArguments;
}

model PositionArguments {
  start?: int32;
  step?: int32;
  format?: PositionEncoding;
}
