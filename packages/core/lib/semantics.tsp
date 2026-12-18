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

/** The value an expression argument must produce when evaluated. */
enum OperandShape {
  anyValue,
  boolean,
  booleanList,
  list,
  numericValue,
  numericList,
  numericOrList,
  operatorDependent,
  transformInput,
}

model EvaluationMetadata {
  expected?: OperandShape;
  scope: EvaluationScope;
  strategy: EvaluationStrategy;
}

auto dec expression(target: Model, metadata: valueof ExpressionMetadata);
auto dec evaluation(
  target: ModelProperty,
  metadata: valueof EvaluationMetadata
);

/** Maturity of grammar declarations and extensions. */
enum FeatureStatus {
  reserved,
  proposed,
  experimental,
  stable,
  deprecated,
}

auto dec maturity(target: Model | ModelProperty, status: valueof FeatureStatus);
