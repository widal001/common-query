using TypeSpec.Reflection;

namespace CommonQuery.Semantics;

enum Category {
  collections,
  arithmetic,
  logic,
  values,
}
enum ResultShape {
  array,
  boolean,
  number,
  value,
}
enum MissingBehavior {
  propagate,
}
enum EvaluationScope {
  enclosing,
  item,
}
enum EvaluationStrategy {
  once,
  literal,
  perItem,
  selectedBranch,
}

model ExpressionMetadata {
  category: Category;
  result: ResultShape;
  missingInput?: MissingBehavior;
  preservesOrder?: boolean;
  example: string;
}

model EvaluationMetadata {
  scope: EvaluationScope;
  strategy: EvaluationStrategy;
}

auto dec expression(target: Model, metadata: valueof ExpressionMetadata);
auto dec evaluation(
  target: ModelProperty,
  metadata: valueof EvaluationMetadata
);
