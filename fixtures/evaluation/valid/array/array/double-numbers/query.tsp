import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  alias Document = numeric[];
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Double numbers" })
  @input(Input.Document)
  @value(Each<Root<numeric[]>, Multiply<[Current<numeric>, 2]>>)
  model Result is numeric[];
}
