import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    item_code: string;
    on_hand: numeric;
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Rename flat fields" })
  @input(Input.Document)
  model Result {
    @value(Input.Document.item_code)
    sku: string;

    @value(Input.Document.on_hand)
    quantity: numeric;
  }
}
