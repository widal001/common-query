import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentWarehouseAddress {
    state: string;
  }

  model DocumentWarehouse {
    code: string;
    address: DocumentWarehouseAddress;
  }

  model Document {
    warehouse: DocumentWarehouse;
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Flatten nested fields" })
  @input(Input.Document)
  model Result {
    @value(Property<Input.Document.warehouse, Input.DocumentWarehouse.code>)
    warehouseCode: string;

    @value(
      Property<
        Property<Input.Document.warehouse, Input.DocumentWarehouse.address>,
        Input.DocumentWarehouseAddress.state
      >
    )
    state: string;
  }
}
