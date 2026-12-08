import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  alias Document = boolean;
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Invert a Boolean flag" })
  @input(Input.Document)
  @value(Not<Current<boolean>>)
  scalar Result extends boolean;
}
