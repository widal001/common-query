import "@common-query/typespec";
import "#fixture-transforms";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    headers: string[];
    values: (numeric | string)[];
  }
}

@transforms(FixtureTransforms.Registry)
namespace Output {
  alias Transforms = FixtureTransforms.Registry;

  model ResultValue {
    sku: string;
    quantity: numeric;
  }

  model Result {
    @query(Versions.v0_1_0, #{ title: "Zip headers and values into an object" })
    @input(Input.Document)
    @value(
      Transform<
        Transforms.zipToObject,
        Root<Input.Document>,
        #{ unequalLength: "error" }
      >
    )
    value: ResultValue;
  }
}
