import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Estimate {
    materials: numeric;
    labor: numeric;
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Add values from sibling fields" })
  @input(Input.Estimate)
  @value(Sum<[Input.Estimate.materials, Input.Estimate.labor]>)
  scalar EstimateTotal extends numeric;
}
