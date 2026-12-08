import "@common-query/typespec";
import "#fixture-transforms";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    item_code: string;
    lot: string;
    notes: null;
  }
}

@transforms(FixtureTransforms.Registry)
namespace Output {
  alias Transforms = FixtureTransforms.Registry;

  model ResultValue {
    sku: string;
    lot: string;
    notes: null;
  }

  model Result {
    @query(Versions.v0_1_0, #{ title: "Rename a key and keep unknown fields" })
    @input(Input.Document)
    @value(
      Transform<
        Transforms.renameKey,
        Root<Input.Document>,
        #{ from: "item_code", to: "sku", onCollision: "error" }
      >
    )
    value: ResultValue;
  }
}
