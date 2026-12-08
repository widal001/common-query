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
  model ResultValueItem {
    item_code: string;
    quantity: numeric;
  }

  @query(Versions.v0_1_0, #{ title: "Filter rows" }, #{ features: #["filter"] })
  @input(Input.Document)
  @value(
    Filter<
      Root<Input.DocumentItem[]>,
      Compare<Input.DocumentItem.quantity, "<", 10>
    >
  )
  model Result is ResultValueItem[];
}
