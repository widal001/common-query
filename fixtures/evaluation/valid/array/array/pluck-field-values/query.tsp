import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentItem {
    item_code: string;
    quantity: numeric;
  }

  alias Document = DocumentItem[];
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Pluck field values" })
  @input(Input.Document)
  @value(Each<Root<Input.DocumentItem[]>, Input.DocumentItem.item_code>)
  model Result is string[];
}
