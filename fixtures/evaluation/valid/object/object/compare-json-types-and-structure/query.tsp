import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentBefore {
    sku: string;
    onHand: numeric;
  }

  model DocumentAfter {
    onHand: numeric;
    sku: string;
  }

  model Document {
    numericId: numeric;
    textId: string;
    before: DocumentBefore;
    after: DocumentAfter;
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Compare JSON types and structures" })
  @input(Input.Document)
  model Result {
    @value(Compare<Input.Document.numericId, "=", Input.Document.textId>)
    sameId: boolean;

    @value(Compare<Input.Document.before, "=", Input.Document.after>)
    sameRecord: boolean;
  }
}
