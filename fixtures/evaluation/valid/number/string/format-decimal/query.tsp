import "@common-query/core";
import "#fixture-transforms";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  alias Document = numeric;
}

@transforms(FixtureTransforms.Registry)
namespace Output {
  alias Transforms = FixtureTransforms.Registry;

  @query(Versions.v0_1_0, #{ title: "Format a number as text" })
  @input(Input.Document)
  @value(Transform<Transforms.formatDecimal, $$INPUT<numeric>, #{ places: 2 }>)
  scalar Result extends string;
}
