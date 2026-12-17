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

  @query(Versions.v0_1_0, #{ title: "Parse a numeric string" })
  @input(Input.Document)
  @value(Transform<Transforms.parseNumber, $$INPUT<string>>)
  scalar Result extends numeric;
}
