import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    label?: string;
    sku: string;
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Provide a fallback for an absent field" })
  @input(Input.Document)
  @value(When<Exists<Input.Document.label>, Input.Document.label, "Untitled">)
  scalar Result extends string;
}
