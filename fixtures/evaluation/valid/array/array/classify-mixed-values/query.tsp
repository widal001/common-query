import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentItem {
    quantity: numeric;
  }

  alias Document = (DocumentItem | unknown[] | numeric | string | null)[];
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Classify mixed values" })
  @input(Input.Document)
  @value(
    Each<
      Root<(Input.DocumentItem | unknown[] | numeric | string | null)[]>,
      And<[
        Exists<Current<
          | Input.DocumentItem
          | unknown[]
          | numeric
          | string
          | null>>,
        Compare<
          Current<Input.DocumentItem | unknown[] | numeric | string | null>,
          "!=",
          null
        >,
        Compare<
          Current<Input.DocumentItem | unknown[] | numeric | string | null>,
          "!=",
          ""
        >,
        Compare<
          Current<Input.DocumentItem | unknown[] | numeric | string | null>,
          "!=",
          []
        >
      ]>
    >
  )
  model Result is boolean[];
}
