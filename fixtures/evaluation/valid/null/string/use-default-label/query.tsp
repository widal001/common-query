import "@common-query/core";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  alias Document = null;
}

namespace Output {
  model Result {
    @query(Versions.v0_1_0, #{ title: "Use a default label for null" })
    @input(Input.Document)
    @value(If<Is<$$CURRENT<null>, "eq", null>, "Untitled", $$CURRENT<null>>)
    label: string | null;
  }
}
