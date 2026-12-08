import "@common-query/typespec";
import "#fixture-transforms";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    headers: string[];
    values: string[];
  }
}

@transforms(FixtureTransforms.Registry)
namespace Output {
  alias Transforms = FixtureTransforms.Registry;

  model ResultValue {
    sku: string;
    quantity: null;
  }

  model Result {
    @query(Versions.v0_1_0, #{ title: "Zip headers with a short row" })
    @input(Input.Document)
    @value(
      Transform<
        Transforms.zipToObject,
        Root<Input.Document>,
        #{ unequalLength: "null-pad" }
      >
    )
    value: ResultValue;
  }
}
