import "@common-query/core";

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
  @query(
    Versions.v0_1_0,
    #{ title: "Check any row" },
    #{ features: #["computed-boolean-lists"] }
  )
  @input(Input.Document)
  @value(
    Or<Each<
      $$INPUT<Input.DocumentItem[]>,
      Is<Input.DocumentItem.quantity, "lt", 10>
    >>
  )
  scalar Result extends boolean;
}
