import "@common-query/typespec";
import "#fixture-transforms";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentItem {
    sku: string;
    quantity: numeric;
  }

  alias Document = DocumentItem[];
}

@transforms(FixtureTransforms.Registry)
namespace Output {
  alias Transforms = FixtureTransforms.Registry;

  model ResultValue {
    A123: numeric;
    B456: numeric;
  }

  model Result {
    @query(Versions.v0_1_0, #{ title: "Index rows by a field" })
    @input(Input.Document)
    @value(
      Transform<
        Transforms.indexBy,
        Root<Input.DocumentItem[]>,
        #{ key: "sku", value: "quantity", onDuplicate: "error" }
      >
    )
    value: ResultValue;
  }
}
