import "@common-query/core";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  alias Document = boolean;
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Select status label" })
  @input(Input.Document)
  @value(If<$$CURRENT<boolean>, "active", "inactive">)
  scalar Result extends string;
}
