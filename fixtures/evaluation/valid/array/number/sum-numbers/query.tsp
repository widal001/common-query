import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  alias Document = numeric[];
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Sum numbers" })
  @input(Input.Document)
  @value(Sum<Root<Input.Document>>)
  scalar SumNumbers extends numeric;
}
