import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    sku: string;
    weightKg: numeric;
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Convert units" })
  @input(Input.Document)
  model Result {
    @value(Input.Document.sku)
    sku: string;

    @value(Multiply<[Input.Document.weightKg, 1000]>)
    weightGrams: numeric;
  }
}
