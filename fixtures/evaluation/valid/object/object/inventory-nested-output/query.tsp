import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentProduct {
    bin?: string;
    sku: string;
    quantity: numeric;
  }

  model Document {
    product: DocumentProduct;
  }
}

namespace Output {
  model ResultValueItem {
    @value(Property<Input.Document.product, Input.DocumentProduct.sku>)
    code: string;

    @value(Property<Input.Document.product, Input.DocumentProduct.bin>)
    bin?: string;
  }

  model ResultValueMetadata {
    $field: string;
    origin: string;
  }

  @query(Versions.v0_1_0, #{ title: "Inventory nested output" })
  @input(Input.Document)
  model Result {
    item: ResultValueItem;

    @value(
      [
        Property<Input.Document.product, Input.DocumentProduct.sku>,
        Property<Input.Document.product, Input.DocumentProduct.quantity>
      ]
    )
    summary: (numeric | string)[];

    @value(Const<#{ $field: "literal", origin: "warehouse" }>)
    metadata: ResultValueMetadata;
  }
}
