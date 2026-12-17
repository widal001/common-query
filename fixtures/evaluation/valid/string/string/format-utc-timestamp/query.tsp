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

  @query(Versions.v0_1_0, #{ title: "Reformat a UTC timestamp" })
  @input(Input.Document)
  @value(
    Transform<
      Transforms.formatUtcTimestamp,
      $$INPUT<string>,
      #{ pattern: "MMM dd, yyyy HH:mm 'UTC'", locale: "en" }
    >
  )
  scalar Result extends string;
}
