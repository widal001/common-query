import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    quantity: numeric;
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Check reorder threshold" })
  @input(Input.Document)
  @value(Compare<Input.Document.quantity, "<", 10>)
  scalar Result extends boolean;
}
