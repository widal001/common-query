import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentItem {
    sku?: string;
    quantity?: numeric;
  }

  alias Document = DocumentItem[];
}

namespace Output {
  @query(
    Versions.v0_1_0,
    #{ title: "Check whether every row matches" },
    #{ features: #["computed-boolean-lists"] }
  )
  @input(Input.Document)
  @value(
    And<Each<
      Root<Input.DocumentItem[]>,
      Exists<Property<Current<Input.DocumentItem>, Input.DocumentItem.sku>>
    >>
  )
  scalar Result extends boolean;
}
