import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentLinesItem {
    amount: numeric;
  }

  model Document {
    rate: numeric;
    lines: DocumentLinesItem[];
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Read the current row and the root" })
  @input(Input.Document)
  @value(
    Each<
      Input.Document.lines,
      Multiply<[
        Property<
          Current<Input.DocumentLinesItem>,
          Input.DocumentLinesItem.amount
        >,
        Property<Root<Input.Document>, Input.Document.rate>
      ]>
    >
  )
  model Result is numeric[];
}
