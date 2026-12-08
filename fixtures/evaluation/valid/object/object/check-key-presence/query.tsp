import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentCleared {
    email: null;
  }

  model DocumentUnknown {
    email?: string;
  }

  model Document {
    cleared: DocumentCleared;
    `unknown`: DocumentUnknown;
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Check whether a key is present" })
  @input(Input.Document)
  model Result {
    @value(
      Exists<Property<Input.Document.cleared, Input.DocumentCleared.email>>
    )
    cleared: boolean;

    @value(
      Exists<Property<Input.Document.`unknown`, Input.DocumentUnknown.email>>
    )
    `unknown`: boolean;
  }
}
