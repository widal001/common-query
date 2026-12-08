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
  @query(Versions.v0_1_0, #{ title: "Summarize inventory" })
  @input(Input.Document)
  model Result {
    @value(Count<Root<Input.DocumentItem[]>>)
    rows: numeric;

    @value(Sum<Each<Root<Input.DocumentItem[]>, Input.DocumentItem.quantity>>)
    units: numeric;
  }
}
