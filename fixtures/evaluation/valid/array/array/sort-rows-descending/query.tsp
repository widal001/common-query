import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentItem {
    sku: string;
    quantity: numeric;
  }

  alias Document = DocumentItem[];
}

namespace Output {
  model ResultValueItem {
    sku: string;
    quantity: numeric;
  }

  @query(
    Versions.v0_1_0,
    #{ title: "Sort rows descending and preserve ties" },
    #{ features: #["sort"] }
  )
  @input(Input.Document)
  @value(Sort<Root<Input.DocumentItem[]>, Input.DocumentItem.quantity, "desc">)
  model Result is ResultValueItem[];
}
