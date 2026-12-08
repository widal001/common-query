import "@common-query/typespec";
import "#fixture-transforms";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    east: numeric;
  }
}

@transforms(FixtureTransforms.Registry)
namespace Output {
  alias Transforms = FixtureTransforms.Registry;

  model ResultValueItem {
    warehouse: string;
    quantity: numeric;
  }

  @query(Versions.v0_1_0, #{ title: "Turn object entries into rows" })
  @input(Input.Document)
  @value(
    Transform<
      Transforms.objectEntries,
      Root<Input.Document>,
      #{ keyField: "warehouse", valueField: "quantity" }
    >
  )
  model Result is ResultValueItem[];
}
