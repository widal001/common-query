import "@common-query/typespec";
import "#fixture-transforms";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    sku: string;
    embedded: string;
  }
}

@transforms(FixtureTransforms.Registry)
namespace Output {
  alias Transforms = FixtureTransforms.Registry;

  alias IsSku<Value> = Transform<
    Transforms.regexMatch,
    Value,
    #{ pattern: "^SKU-[A-Z][0-9]{3}$" }
  >;

  @query(Versions.v0_1_0, #{ title: "Validate text with a regular expression" })
  @input(Input.Document)
  model Result {
    @value(IsSku<Input.Document.sku>)
    sku: boolean;

    @value(IsSku<Input.Document.embedded>)
    embedded: boolean;
  }
}
