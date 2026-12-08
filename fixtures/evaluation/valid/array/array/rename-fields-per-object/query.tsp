import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Row {
    item_code: string;
    quantity: int32;
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Rename fields per object" })
  @input(Input.Row[])
  @value(Each<Root<Input.Row[]>>)
  model Result
    is {
      @value(Input.Row.item_code)
      sku: string;

      @value(Input.Row.quantity)
      units: int32;
    }[];
}
