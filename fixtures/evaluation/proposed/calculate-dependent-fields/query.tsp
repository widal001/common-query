import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Costs {
    materials: numeric;
    labor: numeric;
    tax: numeric;
    deposit: numeric;
  }
}

namespace Output {
  @query(
    Versions.v0_1_0,
    #{ title: "Calculate dependent invoice fields" },
    #{ features: #["target-references"] }
  )
  @input(Input.Costs)
  model Invoice {
    @value(Subtract<Invoice.total, [Input.Costs.deposit]>)
    balanceDue: numeric;

    @value(Sum<[Invoice.subtotal, Input.Costs.tax]>)
    total: numeric;

    @value(Sum<[Input.Costs.materials, Input.Costs.labor]>)
    subtotal: numeric;
  }
}
