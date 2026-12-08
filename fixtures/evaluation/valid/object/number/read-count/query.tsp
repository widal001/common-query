import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    sku: string;
    quantity: numeric;
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Read count" })
  @input(Input.Document)
  @value(Input.Document.quantity)
  scalar Result extends numeric;
}
