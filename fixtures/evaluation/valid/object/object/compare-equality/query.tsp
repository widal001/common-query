import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    status: string;
  }
}

namespace Output {
  alias StatusIs<Status extends string> = Compare<
    Input.Document.status,
    "=",
    Status
  >;
  alias StatusIsNot<Status extends string> = Compare<
    Input.Document.status,
    "!=",
    Status
  >;

  @query(Versions.v0_1_0, #{ title: "Compare equality and inequality" })
  @input(Input.Document)
  model Result {
    @value(StatusIs<"shipped">)
    isShipped: boolean;

    @value(StatusIs<"pending">)
    isPending: boolean;

    @value(StatusIsNot<"pending">)
    isNotPending: boolean;

    @value(StatusIsNot<"shipped">)
    isNotShipped: boolean;
  }
}
