import "@common-query/typespec";
import "#fixture-transforms";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    topLevelCsv: string;
    nestedCsv: string;
    topLevelJson: string;
  }
}

@transforms(FixtureTransforms.Registry)
namespace Output {
  alias Transforms = FixtureTransforms.Registry;

  alias IsInboundCsv<Value> = Transform<
    Transforms.globMatch,
    Value,
    #{ pattern: "inbound/*.csv" }
  >;

  @query(Versions.v0_1_0, #{ title: "Match paths with a glob" })
  @input(Input.Document)
  model Result {
    @value(IsInboundCsv<Input.Document.topLevelCsv>)
    topLevelCsv: boolean;

    @value(IsInboundCsv<Input.Document.nestedCsv>)
    nestedCsv: boolean;

    @value(IsInboundCsv<Input.Document.topLevelJson>)
    topLevelJson: boolean;
  }
}
