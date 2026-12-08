import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  alias Document = string;
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Wrap sku" })
  @input(Input.Document)
  model Result {
    @value(Current<string>)
    sku: string;
  }
}
