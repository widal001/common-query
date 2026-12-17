import "@common-query/core";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document { label?: string; }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Check for a label" })
  @input(Input.Document)
  @value(Exists<Input.Document.label>)
  scalar Result extends boolean;
}
