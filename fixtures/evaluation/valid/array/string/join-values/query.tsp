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

  @query(Versions.v0_1_0, #{ title: "Join values into a string" })
  @input(Input.Document)
  @value(Transform<Transforms.join, Root<string[]>, #{ separator: ", " }>)
  scalar Result extends string;
}
