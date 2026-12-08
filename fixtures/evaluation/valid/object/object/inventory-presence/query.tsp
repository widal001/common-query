import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentEmptyObject {}

  model Document {
    missing?: unknown;
    nullValue: null;
    emptyText: string;
    emptyList: unknown[];
    zero: numeric;
    unavailable: boolean;
    emptyObject: DocumentEmptyObject;
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Inventory presence" })
  @input(Input.Document)
  model Result {
    @value(Exists<Input.Document.missing>)
    missing: boolean;

    @value(Exists<Input.Document.nullValue>)
    nullValue: boolean;

    @value(Exists<Input.Document.emptyText>)
    emptyText: boolean;

    @value(Exists<Input.Document.emptyList>)
    emptyList: boolean;

    @value(Exists<Input.Document.zero>)
    zero: boolean;

    @value(Exists<Input.Document.unavailable>)
    unavailable: boolean;

    @value(Exists<Input.Document.emptyObject>)
    emptyObject: boolean;
  }
}
