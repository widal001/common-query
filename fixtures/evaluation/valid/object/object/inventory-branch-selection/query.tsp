import "@common-query/typespec";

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
    @value(When<true, Const<#["A", "B"]>, Each<Input.Document.invalidItems>>)
    selected: unknown;

    @value(When<false, "A">)
    omitted?: unknown;

    @value(When<Input.Document.missing, "A", "B">)
    blank?: unknown;

    @value(When<false, Each<Input.Document.invalidItems>, "B">)
    fallback: unknown;
  }
}
