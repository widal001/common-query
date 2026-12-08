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
  @query(Versions.v0_1_0, #{ title: "Sum rows" })
  @input(Input.Document)
  @value(Sum<Each<Root<Input.DocumentItem[]>, Input.DocumentItem.quantity>>)
  scalar Result extends numeric;
}
