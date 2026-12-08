import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentLinesItem {
    sku: string;
  }

  model Document {
    lines: (DocumentLinesItem | null)[];
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Count items in a nested array" })
  @input(Input.Document)
  @value(Count<Input.Document.lines>)
  scalar Result extends numeric;
}
