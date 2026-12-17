import "@common-query/core";
import "#fixture-transforms";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  alias Document = string;
}

@transforms(FixtureTransforms.Registry)
namespace Output {
  alias Transforms = FixtureTransforms.Registry;

  @query(Versions.v0_1_0, #{ title: "Check whether a string contains text" })
  @input(Input.Document)
  @value(Transform<Transforms.containsText, $$CURRENT<string>, #{ text: "A123" }>)
  scalar Result extends boolean;
}
