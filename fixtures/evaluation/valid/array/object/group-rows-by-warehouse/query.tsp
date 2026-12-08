import "@common-query/typespec";
import "#fixture-transforms";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentItem {
    warehouse: string;
    quantity: numeric;
  }

  alias Document = DocumentItem[];
}

@transforms(FixtureTransforms.Registry)
namespace Output {
  alias Transforms = FixtureTransforms.Registry;

  model ResultValue {
    east: numeric;
    west: numeric;
  }

  model Result {
    @query(Versions.v0_1_0, #{ title: "Group rows by warehouse" })
    @input(Input.Document)
    @value(
      Transform<
        Transforms.groupSum,
        Root<Input.DocumentItem[]>,
        #{ key: "warehouse", amount: "quantity" }
      >
    )
    value: ResultValue;
  }
}
