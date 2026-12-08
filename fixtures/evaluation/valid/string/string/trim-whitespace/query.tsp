import "@common-query/typespec";
import "#fixture-transforms";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  alias Document = string;
}

@transforms(FixtureTransforms.Registry)
namespace Output {
  alias Transforms = FixtureTransforms.Registry;

  @query(Versions.v0_1_0, #{ title: "Trim whitespace" })
  @input(Input.Document)
  @value(Transform<Transforms.trim, Current<string>>)
  scalar Result extends string;
}
