import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentLinesItem {
    sku: string;
  }

  model Document {
    lines: DocumentLinesItem[];
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Pluck line skus" })
  @input(Input.Document)
  @value(Each<Input.Document.lines, Input.DocumentLinesItem.sku>)
  model Result is string[];
}
