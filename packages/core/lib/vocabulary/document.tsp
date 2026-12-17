namespace CommonQuery.Vocabulary;

/** A versioned query file with one expression and optional declarations. */
model Query {
  ...Record<unknown>;
  commonQueryVersion: CommonQueryVersion;
  query: Expression;
  metadata?: Record<unknown>;
  requires?: Requirements;
}

@pattern("^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(?:-(?:0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*)(?:\\.(?:0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*))*)?(?:\\+[0-9A-Za-z-]+(?:\\.[0-9A-Za-z-]+)*)?(?![\\s\\S])")
scalar CommonQueryVersion extends string;

model Requirements {
  features?: string[];
  transforms?: Record<TransformContract>;
}

model TransformContract {
  value: SchemaDeclaration;
  params?: Record<SchemaDeclaration>;
}

alias SchemaDeclaration = Record<unknown> | boolean;
