import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    region: string;
    allowedRegions: string[];
  }
}

namespace Output {
  alias IsAllowed<Region> = Compare<
    Region,
    "in",
    Input.Document.allowedRegions
  >;
  alias Allows<Region extends string> = Compare<
    Input.Document.allowedRegions,
    "contains",
    Region
  >;

  @query(Versions.v0_1_0, #{ title: "Check membership in either direction" })
  @input(Input.Document)
  model Result {
    @value(IsAllowed<Input.Document.region>)
    regionAllowed: boolean;

    @value(IsAllowed<"central">)
    centralAllowed: boolean;

    @value(Allows<"east">)
    listContainsEast: boolean;

    @value(Allows<"central">)
    listContainsCentral: boolean;
  }
}
