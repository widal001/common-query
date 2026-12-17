import "@common-query/core";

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
      $$INPUT<(Input.DocumentItem | unknown[] | numeric | string | null)[]>,
      And<[
        Exists<$$CURRENT<
          | Input.DocumentItem
          | unknown[]
          | numeric
          | string
          | null>>,
        Not<Is<
          $$CURRENT<Input.DocumentItem | unknown[] | numeric | string | null>, "eq",
          null
        >>,
        Not<Is<
          $$CURRENT<Input.DocumentItem | unknown[] | numeric | string | null>, "eq",
          ""
        >>,
        Not<Is<
          $$CURRENT<Input.DocumentItem | unknown[] | numeric | string | null>, "eq",
          []
        >>
      ]>
    >
  )
  model Result is boolean[];
}
