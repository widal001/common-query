import "@common-query/core";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    amount: numeric;
    adjustment?: numeric;
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Arithmetic boundaries" })
  @input(Input.Document)
  model Result {
    @value(Divide<Input.Document.amount, 3>)
    third: numeric;

    @value(Subtract<Input.Document.amount, []>)
    unchanged: numeric;

    @value(Divide<Input.Document.amount, Input.Document.adjustment>)
    ratio?: numeric;

    @value(Subtract<Input.Document.amount, [Input.Document.adjustment]>)
    balance?: numeric;
  }
}
