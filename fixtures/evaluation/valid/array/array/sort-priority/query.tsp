import "@common-query/core";
using CommonQuery;
using CommonQuery.Expr;

model Row {
  priority: int32;
  name: string;
}

@query(Versions.v0_1_0, #{ title: "Sort by priority, then name" })
@input(Row[])
@value(Sort<$$INPUT<Row[]>, [By<Row.priority, "desc">, By<Row.name>]>)
model Result is Row[];
