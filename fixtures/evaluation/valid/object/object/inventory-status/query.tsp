import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    available: boolean;
    quantity: numeric;
    substitutes: unknown[];
    nextShipment: null;
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Inventory status" })
  @input(Input.Document)
  model Result {
    @value(When<Input.Document.available, "in stock", "out of stock">)
    status: unknown;

    @value(Input.Document.quantity)
    quantity: numeric;

    @value(Input.Document.available)
    available: boolean;

    @value(Input.Document.substitutes)
    substitutes: unknown[];

    @value(Input.Document.nextShipment)
    nextShipment: null;
  }
}
