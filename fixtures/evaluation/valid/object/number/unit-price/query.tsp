import "@common-query/core";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    total: numeric;
    quantity: numeric;
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Calculate a unit price" })
  @input(Input.Document)
  @value(Divide<Input.Document.total, Input.Document.quantity>)
  scalar Result extends numeric;
}
