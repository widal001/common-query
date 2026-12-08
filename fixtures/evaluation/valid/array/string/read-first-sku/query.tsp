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
  @query(Versions.v0_1_0, #{ title: "Read first sku" })
  @input(Input.Document)
  @value(Field<"[0].item_code">)
  scalar Result extends string;
}
