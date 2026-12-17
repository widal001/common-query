import "@common-query/core";
import "#fixture-transforms";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  alias Document = (numeric | string)[][];
}

@transforms(FixtureTransforms.Registry)
namespace Output {
  alias Transforms = FixtureTransforms.Registry;

  @query(Versions.v0_1_0, #{ title: "Zip arrays by position" })
  @input(Input.Document)
  @value(
    Transform<
      Transforms.zip,
      $$INPUT<(numeric | string)[][]>,
      #{ unequalLength: "null-pad" }
    >
  )
  model Result is (numeric | string)[][];
}
