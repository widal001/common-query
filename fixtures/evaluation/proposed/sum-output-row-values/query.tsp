import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentLinesItem {
    quantity: numeric;
    unitPrice: numeric;
  }

  model Document {
    lines: DocumentLinesItem[];
  }
}

namespace Output {
  model ResultValueLinesItem {
    @value(
      Multiply<[
        Input.DocumentLinesItem.quantity,
        Input.DocumentLinesItem.unitPrice
      ]>
    )
    lineTotal: numeric;
  }

  @query(
    Versions.v0_1_0,
    #{ title: "Return calculated rows and sum their values" },
    #{ features: #["target-references"] }
  )
  @input(Input.Document)
  model Result {
    @value(
      Sum<Each<Output.Result.lines, Output.ResultValueLinesItem.lineTotal>>
    )
    total: numeric;

    @value(Each<Input.Document.lines>)
    lines: ResultValueLinesItem[];
  }
}
