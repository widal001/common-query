import "@common-query/typespec";
import "#fixture-transforms";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentProducts {
    A123: string;
  }

  model DocumentLinesItem {
    sku: string;
    quantity: numeric;
  }

  model Document {
    products: DocumentProducts;
    lines: DocumentLinesItem[];
  }
}

@transforms(FixtureTransforms.Registry)
namespace Output {
  alias Transforms = FixtureTransforms.Registry;

  model ResultValueItem {
    sku: string;
    quantity: numeric;
    productName?: string;
  }

  @query(Versions.v0_1_0, #{ title: "Enrich rows from a lookup" })
  @input(Input.Document)
  @value(
    Transform<
      Transforms.enrichByLookup,
      Root<Input.Document>,
      #{ key: "sku", into: "productName" }
    >
  )
  model Result is ResultValueItem[];
}
