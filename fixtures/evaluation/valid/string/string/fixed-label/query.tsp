import "@common-query/core";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  alias Document = string;
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Return a fixed label" })
  @input(Input.Document)
  @value(Literal<"ready">)
  scalar Result extends string;
}
