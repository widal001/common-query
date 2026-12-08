import "@common-query/typespec";
import "#fixture-transforms";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  alias Document = string[];
}

@transforms(FixtureTransforms.Registry)
namespace Output {
  alias Transforms = FixtureTransforms.Registry;

  @query(Versions.v0_1_0, #{ title: "Deduplicate values" })
  @input(Input.Document)
  @value(Transform<Transforms.uniqueStable, Root<string[]>>)
  model Result is string[];
}
