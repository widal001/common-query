import "@common-query/core";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  alias Document = numeric[];
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Sum numbers" })
  @input(Input.Document)
  @value(Sum<$$INPUT<Input.Document>>)
  scalar SumNumbers extends numeric;
}
