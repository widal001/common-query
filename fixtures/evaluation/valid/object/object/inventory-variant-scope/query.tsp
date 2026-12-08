import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentVariantsItem {
    label?: string;
    sku?: string;
  }

  model Document {
    label: string;
    variants: DocumentVariantsItem[];
  }
}

namespace Output {
  model ResultValueOriginalVariantsItem {
    label?: string;
    sku?: string;
  }

  @query(Versions.v0_1_0, #{ title: "Inventory variant scope" })
  @input(Input.Document)
  model Result {
    @value(Each<Input.Document.variants, Input.DocumentVariantsItem.label>)
    labels: (string | null)[];

    @value(Each<Input.Document.variants>)
    originalVariants: ResultValueOriginalVariantsItem[];
  }
}
