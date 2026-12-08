import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Variant {
    label: string;
  }

  model Row {
    sku: string;
    bin?: string;
    variants: Variant[];
  }
}

namespace Output {
  @query(
    Versions.v0_1_0,
    #{ title: "Inventory field selection", version: "2.0.0" }
  )
  @input(Input.Row)
  model Inventory {
    @value(Input.Row.sku)
    code: string;

    @value(When<Exists<Input.Row.bin>, Input.Row.bin>)
    location?: string;

    @value(Each<Input.Row.variants, Input.Variant.label>)
    labels: string[];
  }
}
