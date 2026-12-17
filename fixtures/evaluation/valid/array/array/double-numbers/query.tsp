import "@common-query/core";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  alias Document = numeric[];
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Double numbers" })
  @input(Input.Document)
  @value(Each<$$INPUT<numeric[]>, Multiply<[$$CURRENT<numeric>, 2]>>)
  model Result is numeric[];
}
