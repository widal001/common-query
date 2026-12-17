import "@common-query/core";
import "#fixture-transforms";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  alias Document = string[];
}

@transforms(FixtureTransforms.Registry)
namespace Output {
  alias Transforms = FixtureTransforms.Registry;

  model ResultValueItem {
    quantity?: numeric;
    invalid?: string;
  }

  @query(Versions.v0_1_0, #{ title: "Recover from an invalid numeric value" })
  @input(Input.Document)
  @value(
    Each<
      $$INPUT<string[]>,
      Transform<Transforms.parseNumberOrDiagnostic, $$CURRENT<string>>
    >
  )
  model Result is ResultValueItem[];
}
