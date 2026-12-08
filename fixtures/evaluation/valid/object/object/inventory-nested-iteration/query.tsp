import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentWarehousesItemItemsItem {
    sku?: string;
  }

  model DocumentWarehousesItem {
    name: string;
    items: DocumentWarehousesItemItemsItem[];
  }

  model Document {
    warehouses: DocumentWarehousesItem[];
  }
}

namespace Output {
  model ResultValueBinsItem {
    @value(Input.DocumentWarehousesItem.name)
    name: string;

    @value(
      Each<
        Input.DocumentWarehousesItem.items,
        When<
          Exists<Input.DocumentWarehousesItemItemsItem.sku>,
          Input.DocumentWarehousesItemItemsItem.sku,
          "unassigned"
        >
      >
    )
    codes: string[];
  }

  @query(Versions.v0_1_0, #{ title: "Inventory nested iteration" })
  @input(Input.Document)
  model Result {
    @value(Each<Input.Document.warehouses>)
    bins: ResultValueBinsItem[];
  }
}
