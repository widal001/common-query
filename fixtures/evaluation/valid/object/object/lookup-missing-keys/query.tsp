import "@common-query/core";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    labels: Record<unknown>;
    fallback: string;
    missingTable?: Record<unknown>;
    missingKey?: string;
  }
}
namespace Output {
  @query(Versions.v0_1_0, #{ title: "Lookup exact keys and fallbacks" })
  @input(Input.Document)
  model Result {
    @value(Lookup<"A.1", Input.Document.labels>)
    exact: unknown;
    @value(Lookup<"empty", Input.Document.labels, Input.Document.fallback>)
    `null`: unknown;
    @value(Lookup<"false", Input.Document.labels, Input.Document.fallback>)
    `false`: unknown;
    @value(Lookup<"__proto__", Input.Document.labels>)
    own: unknown;
    @value(Lookup<"toString", Input.Document.labels>)
    missing?: unknown;
    @value(Lookup<"B", Input.Document.labels, Input.Document.fallback>)
    fallback: unknown;
    @value(Lookup<"A", Input.Document.missingTable, Input.Document.fallback>)
    missingTable: unknown;
    @value(Lookup<Input.Document.missingKey, Input.Document.labels, Input.Document.fallback>)
    missingKey: unknown;
    @value(Lookup<"code", Literal<#{ code: "Literal" }>>)
    literal: unknown;
    @value(Lookup<"A.1", Input.Document.labels, Divide<1, 0>>)
    lazy: unknown;
  }
}
