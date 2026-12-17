import "@common-query/core";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    quantity: numeric;
  }
}

namespace Output {
  alias CompareQuantity<
    Operator extends valueof CommonQuery.Vocabulary.Comparison,
    Threshold extends numeric
  > = Is<Input.Document.quantity, Operator, Threshold>;

  @query(Versions.v0_1_0, #{ title: "Compare numeric order and thresholds" })
  @input(Input.Document)
  model Result {
    @value(CompareQuantity<"lt", 11>)
    lessThanHigherThreshold: boolean;

    @value(CompareQuantity<"lt", 10>)
    lessThanEqualThreshold: boolean;

    @value(CompareQuantity<"lte", 10>)
    atMostEqualThreshold: boolean;

    @value(CompareQuantity<"lte", 9>)
    atMostLowerThreshold: boolean;

    @value(CompareQuantity<"gt", 9>)
    greaterThanLowerThreshold: boolean;

    @value(CompareQuantity<"gt", 10>)
    greaterThanEqualThreshold: boolean;

    @value(CompareQuantity<"gte", 10>)
    atLeastEqualThreshold: boolean;

    @value(CompareQuantity<"gte", 11>)
    atLeastHigherThreshold: boolean;
  }
}
