import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model CatalogItem {
    name: string;
  }

  model CatalogEntry {
    item: CatalogItem;
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Read display name" })
  @input(Input.CatalogEntry)
  @value(Property<Input.CatalogEntry.item, Input.CatalogItem.name>)
  scalar DisplayName extends string;
}
