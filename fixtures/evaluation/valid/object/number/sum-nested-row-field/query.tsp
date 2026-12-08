import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Line {
    amount: numeric | null;
  }

  model Invoice {
    lines: Line[];
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Sum a field across a nested array" })
  @input(Input.Invoice)
  @value(Sum<Each<Input.Invoice.lines, Input.Line.amount>>)
  scalar InvoiceTotal extends numeric;
}
