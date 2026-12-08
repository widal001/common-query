import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  alias Document = null;
}

namespace Output {
  model Result {
    @query(Versions.v0_1_0, #{ title: "Use a default label for null" })
    @input(Input.Document)
    @value(When<Compare<Current<null>, "=", null>, "Untitled", Current<null>>)
    label: string | null;
  }
}
