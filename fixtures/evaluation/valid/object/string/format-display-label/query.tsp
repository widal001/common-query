import "@common-query/typespec";
import "#fixture-transforms";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    sku: string;
    name: string;
  }
}

@transforms(FixtureTransforms.Registry)
namespace Output {
  alias Transforms = FixtureTransforms.Registry;

  @query(Versions.v0_1_0, #{ title: "Format display label" })
  @input(Input.Document)
  @value(
    Transform<
      Transforms.formatTemplate,
      Root<Input.Document>,
      #{ template: "{sku} — {name}" }
    >
  )
  scalar Result extends string;
}
