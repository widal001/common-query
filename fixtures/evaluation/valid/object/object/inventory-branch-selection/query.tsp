import "@common-query/core";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    invalidItems: unknown;
    missing?: boolean;
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Inventory branch selection" })
  @input(Input.Document)
  model Result {
    @value(If<true, Literal<#["A", "B"]>, Each<Input.Document.invalidItems>>)
    selected: unknown;

    @value(If<false, "A">)
    omitted?: unknown;

    @value(If<Input.Document.missing, "A", "B">)
    blank?: unknown;

    @value(If<false, Each<Input.Document.invalidItems>, "B">)
    fallback: unknown;
  }
}
