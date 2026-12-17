import "@common-query/core";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  alias Document = null;
}

namespace Output {
  model Result {
    @query(Versions.v0_1_0, #{ title: "Preserve null root" })
    @input(Input.Document)
    @value($$INPUT<null>)
    value: null;
  }
}
