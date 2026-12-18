import "@common-query/core";

using CommonQuery;
using CommonQuery.Expr;

@query(Versions.v0_1_0, #{ title: "Read item indices" })
@input(string[])
@value(Each<$$INPUT<string[]>, $$INDEX>)
model Result is integer[];
