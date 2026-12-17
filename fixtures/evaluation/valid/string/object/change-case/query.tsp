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

  @query(Versions.v0_1_0, #{ title: "Convert text to upper and lower case" })
  @input(Input.Document)
  model Result {
    @value(Transform<Transforms.uppercase, $$CURRENT<string>>)
    displayCode: string;

    @value(Transform<Transforms.lowercase, $$CURRENT<string>>)
    lookupKey: string;
  }
}
