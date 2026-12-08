import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Line {
    quantity: numeric;
    unitPrice: numeric;
  }

  model Invoice {
    lines: Line[];
  }
}

namespace Output {
  alias LineTotal = Multiply<[Input.Line.quantity, Input.Line.unitPrice]>;

  @query(
    Versions.v0_1_0,
    #{ title: "Calculate a value per row and sum the results" }
  )
  @input(Input.Invoice)
  @value(Sum<Each<Input.Invoice.lines, LineTotal>>)
  scalar InvoiceTotal extends numeric;
}
