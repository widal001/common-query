import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentItemsItem {
    value?: string;
  }

  model Document {
    missing?: string;
    null: null;
    emptyText: string;
    emptyList: unknown[];
    items: DocumentItemsItem[];
  }
}

namespace Output {
  model ResultValueNested {
    @value(Input.Document.missing)
    missing?: string;
  }

  @query(Versions.v0_1_0, #{ title: "Missing and blank values" })
  @input(Input.Document)
  model Result {
    @value(Input.Document.missing)
    missing?: string;

    @value(Input.Document.null)
    null: null;

    @value(Input.Document.emptyText)
    emptyText: string;

    @value(Input.Document.emptyList)
    emptyList: unknown[];

    nested: ResultValueNested;

    @value([Input.Document.missing, Input.Document.emptyText])
    list: (string | null)[];

    @value(Each<Input.Document.items, Input.DocumentItemsItem.value>)
    mapped: (string | null)[];

    @value(Exists<Input.Document.emptyText>)
    exists: boolean;

    @value(When<false, true>)
    noAlternative?: unknown;

    @value(When<false, true, null>)
    nullAlternative: unknown;
  }
}
