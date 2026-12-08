import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    sku: string;
    name: string;
    internalCost: numeric;
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Drop unselected fields" })
  @input(Input.Document)
  model Result {
    @value(Input.Document.sku)
    sku: string;

    @value(Input.Document.name)
    name: string;
  }
}
