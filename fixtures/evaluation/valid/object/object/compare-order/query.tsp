import "@common-query/typespec";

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
  > = Compare<Input.Document.quantity, Operator, Threshold>;

  @query(Versions.v0_1_0, #{ title: "Compare numeric order and thresholds" })
  @input(Input.Document)
  model Result {
    @value(CompareQuantity<"<", 11>)
    lessThanHigherThreshold: boolean;

    @value(CompareQuantity<"<", 10>)
    lessThanEqualThreshold: boolean;

    @value(CompareQuantity<"<=", 10>)
    atMostEqualThreshold: boolean;

    @value(CompareQuantity<"<=", 9>)
    atMostLowerThreshold: boolean;

    @value(CompareQuantity<">", 9>)
    greaterThanLowerThreshold: boolean;

    @value(CompareQuantity<">", 10>)
    greaterThanEqualThreshold: boolean;

    @value(CompareQuantity<">=", 10>)
    atLeastEqualThreshold: boolean;

    @value(CompareQuantity<">=", 11>)
    atLeastHigherThreshold: boolean;
  }
}
