import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  alias Document = numeric;
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Convert kilograms to grams" })
  @input(Input.Document)
  @value(Multiply<[Current<numeric>, 1000]>)
  scalar Result extends numeric;
}
