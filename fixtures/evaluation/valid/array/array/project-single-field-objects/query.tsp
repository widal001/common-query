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
    @value(Input.DocumentItem.item_code)
    item_code: string;
  }

  @query(Versions.v0_1_0, #{ title: "Project single field objects" })
  @input(Input.Document)
  @value(Each<Root<Input.DocumentItem[]>>)
  model Result is ResultValueItem[];
}
