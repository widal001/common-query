import "@common-query/core";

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
    #{ title: "Sort rows by a field" },
    #{ features: #["sort"] }
  )
  @input(Input.Document)
  @value(Sort<$$INPUT<Input.DocumentItem[]>, Input.DocumentItem.quantity>)
  model Result is ResultValueItem[];
}
