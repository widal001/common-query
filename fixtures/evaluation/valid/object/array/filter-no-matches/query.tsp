import "@common-query/core";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentRowsItem {
    include?: boolean;
  }

  model Document {
    rows: DocumentRowsItem[];
  }
}

namespace Output {
  @query(
    Versions.v0_1_0,
    #{ title: "Keep an empty array when no items match" },
    #{ features: #["filter"] }
  )
  @input(Input.Document)
  @value(Filter<Input.Document.rows, Is<Input.DocumentRowsItem.include, Op.eq, true>>)
  model Result is unknown[];
}
