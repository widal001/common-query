import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  alias Document = string[];
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Take a range of array items" })
  @input(Input.Document)
  @value(Slice<Root<Input.Document>, 1, 3>)
  model Result is string[];
}
