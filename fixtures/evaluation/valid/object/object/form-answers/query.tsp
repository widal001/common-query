import "@common-query/core";
using CommonQuery;
using CommonQuery.Expr;

model Answers {
  answer?: boolean;
  name: string;
  flags: boolean[];
}
const label = "Contact";

@query(Versions.v0_1_0, #{ title: "Keep answered form fields" })
@input(Answers)
model Result {
  header: {
    kind: "form";
    @value(label) title: string;
    @value(Is<Answers.name, Op.like, "Jo%">) matches: boolean;
  };
  @value(If<Exists<Answers.answer>, Answers.answer>) answer?: boolean;
  @value(And<Answers.flags>) all: boolean;
  @value(Or<Answers.flags>) any: boolean;
  @value(Literal<#{ $get: "name" }>) data: unknown;
}
