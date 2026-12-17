import "@common-query/core";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    balance: numeric;
    fee: numeric;
    payment: numeric;
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Calculate the remaining balance" })
  @input(Input.Document)
  @value(Subtract<Input.Document.balance, [Input.Document.fee, Input.Document.payment]>)
  scalar Result extends numeric;
}
