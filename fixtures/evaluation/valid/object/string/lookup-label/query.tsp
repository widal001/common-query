import "@common-query/core";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document { status: string; labels: Record<string>; fallback: string; }
}
namespace Output {
  @query(Versions.v0_1_0, #{ title: "Look up a status label" })
  @input(Input.Document)
  @value(Lookup<Input.Document.status, Input.Document.labels, Input.Document.fallback>)
  scalar Result extends string;
}
