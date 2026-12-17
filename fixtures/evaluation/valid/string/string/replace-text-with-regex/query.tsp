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

  @query(
    Versions.v0_1_0,
    #{ title: "Replace text matched by a regular expression" }
  )
  @input(Input.Document)
  @value(
    Transform<
      Transforms.regexReplace,
      $$CURRENT<string>,
      #{ pattern: " +", replacement: "-", all: true }
    >
  )
  scalar Result extends string;
}
