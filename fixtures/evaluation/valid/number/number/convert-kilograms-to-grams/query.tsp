import "@common-query/core";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  alias Document = numeric;
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Convert kilograms to grams" })
  @input(Input.Document)
  @value(Multiply<[$$CURRENT<numeric>, 1000]>)
  scalar Result extends numeric;
}
