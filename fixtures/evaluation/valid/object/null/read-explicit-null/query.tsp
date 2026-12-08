import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    discontinuedAt: null;
  }
}

namespace Output {
  model Result {
    @query(Versions.v0_1_0, #{ title: "Read explicit null" })
    @input(Input.Document)
    @value(Input.Document.discontinuedAt)
    value: null;
  }
}
