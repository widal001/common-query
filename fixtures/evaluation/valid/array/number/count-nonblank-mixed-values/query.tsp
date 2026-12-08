import "@common-query/typespec";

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
      Root<(
        | Input.DocumentItem
        | unknown[]
        | boolean
        | numeric
        | string
        | null)[]>,
      And<[
        Exists<Current<
          | Input.DocumentItem
          | unknown[]
          | boolean
          | numeric
          | string
          | null>>,
        Compare<
          Current<
            | Input.DocumentItem
            | unknown[]
            | boolean
            | numeric
            | string
            | null>,
          "!=",
          null
        >,
        Compare<
          Current<
            | Input.DocumentItem
            | unknown[]
            | boolean
            | numeric
            | string
            | null>,
          "!=",
          ""
        >,
        Compare<
          Current<
            | Input.DocumentItem
            | unknown[]
            | boolean
            | numeric
            | string
            | null>,
          "!=",
          []
        >
      ]>
    >>
  )
  scalar Result extends numeric;
}
