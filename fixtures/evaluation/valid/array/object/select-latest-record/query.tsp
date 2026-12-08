import "@common-query/typespec";
import "#fixture-transforms";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentItem {
    id: string;
    shippedAt: string;
  }

  alias Document = DocumentItem[];
}

@transforms(FixtureTransforms.Registry)
namespace Output {
  alias Transforms = FixtureTransforms.Registry;

  model ResultValue {
    id: string;
    shippedAt: string;
  }

  model Result {
    @query(
      Versions.v0_1_0,
      #{ title: "Select a whole record by its maximum field" },
      #{ features: #["sort"] }
    )
    @input(Input.Document)
    @value(
      Transform<
        Transforms.last,
        Sort<Root<Input.DocumentItem[]>, Input.DocumentItem.shippedAt>
      >
    )
    value: ResultValue;
  }
}
