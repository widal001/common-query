import "@common-query/core";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentItem {
    sku: string;
  }

  alias Document = (
    | DocumentItem
    | unknown[]
    | boolean
    | numeric
    | string
    | null)[];
}

namespace Output {
  @query(
    Versions.v0_1_0,
    #{ title: "Count nonblank mixed values" },
    #{ features: #["filter"] }
  )
  @input(Input.Document)
  @value(
    Count<Filter<
      $$INPUT<(
        | Input.DocumentItem
        | unknown[]
        | boolean
        | numeric
        | string
        | null)[]>,
      And<[
        Exists<$$CURRENT<
          | Input.DocumentItem
          | unknown[]
          | boolean
          | numeric
          | string
          | null>>,
        Not<Is<
          $$CURRENT<
            | Input.DocumentItem
            | unknown[]
            | boolean
            | numeric
            | string
            | null>, "eq",
          null
        >>,
        Not<Is<
          $$CURRENT<
            | Input.DocumentItem
            | unknown[]
            | boolean
            | numeric
            | string
            | null>, "eq",
          ""
        >>,
        Not<Is<
          $$CURRENT<
            | Input.DocumentItem
            | unknown[]
            | boolean
            | numeric
            | string
            | null>, "eq",
          []
        >>
      ]>
    >>
  )
  scalar Result extends numeric;
}
