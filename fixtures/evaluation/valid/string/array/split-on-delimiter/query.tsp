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

  @query(Versions.v0_1_0, #{ title: "Split a string into values" })
  @input(Input.Document)
  @value(
    Transform<Transforms.splitLiteral, Current<string>, #{ separator: "|" }>
  )
  model Result is string[];
}
