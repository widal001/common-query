import "@common-query/typespec";
import "#fixture-transforms";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentDefaults {
    region: string;
    retries: numeric;
  }

  model DocumentOverrides {
    region: null;
    timeout: numeric;
  }

  model Document {
    defaults: DocumentDefaults;
    overrides: DocumentOverrides;
  }
}

@transforms(FixtureTransforms.Registry)
namespace Output {
  alias Transforms = FixtureTransforms.Registry;

  model ResultValue {
    region: null;
    retries: numeric;
    timeout: numeric;
  }

  model Result {
    @query(Versions.v0_1_0, #{ title: "Merge defaults and overrides" })
    @input(Input.Document)
    @value(
      Transform<
        Transforms.mergeObjects,
        [Input.Document.defaults, Input.Document.overrides],
        #{ precedence: "last" }
      >
    )
    value: ResultValue;
  }
}
