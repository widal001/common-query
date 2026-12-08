import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Row {
    sku: string;
  }

  alias Document = Row[];
}

namespace Output {
  @query(
    Versions.v0_1_0,
    #{ title: "Check every item in an empty array" },
    #{ features: #["computed-boolean-lists"] }
  )
  @input(Input.Document)
  @value(
    And<Each<
      Root<Input.Document>,
      Exists<Property<Current<Input.Row>, Input.Row.sku>>
    >>
  )
  scalar Result extends boolean;
}
