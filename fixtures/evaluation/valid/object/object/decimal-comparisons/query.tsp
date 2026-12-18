import "@common-query/core";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    amount: string;
    code: string;
    large: string;
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Decimal comparisons" })
  @input(Input.Document)
  model Result {
    @value(Is<Input.Document.amount, Op.gt, 0, As.decimal>)
    positive: boolean;
    @value(Is<Input.Document.amount, Op.eq, "100.0", As.decimal>)
    equal: boolean;
    @value(Is<Input.Document.amount, Op.in, ["100.0", 200], As.decimal>)
    member: boolean;
    @value(Is<Input.Document.large, Op.gt, "9007199254740992", As.decimal>)
    exact: boolean;
    @value(Is<Input.Document.code, Op.eq, "2134">)
    codeMatches: boolean;
  }
}
