import "@common-query/core";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  alias Document = boolean;
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Invert a Boolean flag" })
  @input(Input.Document)
  @value(Not<$$CURRENT<boolean>>)
  scalar Result extends boolean;
}
