import "@common-query/core";
import "#fixture-transforms";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  alias Document = integer;
}

@transforms(FixtureTransforms.Registry)
namespace Output {
  alias Transforms = FixtureTransforms.Registry;

  @query(Versions.v0_1_0, #{ title: "Format an epoch timestamp as a UTC date" })
  @input(Input.Document)
  @value(
    Transform<
      Transforms.formatUtcDate,
      $$INPUT<integer>,
      #{ pattern: "yyyy-MM-dd" }
    >
  )
  scalar Result extends string;
}
