import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  alias Document = numeric;
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Round a number" })
  @input(Input.Document)
  @value(Round<Root<numeric>, 1>)
  scalar Result extends numeric;
}
