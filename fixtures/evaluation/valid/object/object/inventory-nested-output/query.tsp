import "@common-query/core";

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
    @value(Input.DocumentProduct.sku)
    code: string;

    @value(Input.DocumentProduct.bin)
    bin?: string;
  }

  model ResultValueMetadata {
    $field: string;
    origin: string;
  }

  @query(Versions.v0_1_0, #{ title: "Inventory nested output" })
  @input(Input.Document)
  model Result {
    @value(Input.Document.product)
    item: ResultValueItem;

    @value(
      [
        Path<[Input.Document.product, Input.DocumentProduct.sku]>,
        Path<[Input.Document.product, Input.DocumentProduct.quantity]>
      ]
    )
    summary: (numeric | string)[];

    @value(Literal<#{ $field: "literal", origin: "warehouse" }>)
    metadata: ResultValueMetadata;
  }
}
