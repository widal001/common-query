import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    shipCity: string;
    shipState: string;
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Nest flat fields" })
  @input(Input.Document)
  model Result {
    shipping: {
      @value(Input.Document.shipCity)
      city: string;

      @value(Input.Document.shipState)
      state: string;
    };
  }
}
