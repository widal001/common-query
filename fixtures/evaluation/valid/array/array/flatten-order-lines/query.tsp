import "@common-query/typespec";
import "#fixture-transforms";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentItemLinesItem {
    sku: string;
  }

  model DocumentItem {
    lines: DocumentItemLinesItem[];
  }

  alias Document = DocumentItem[];
}

@transforms(FixtureTransforms.Registry)
namespace Output {
  alias Transforms = FixtureTransforms.Registry;

  model ResultValueItem {
    sku: string;
  }

  @query(Versions.v0_1_0, #{ title: "Flatten order lines" })
  @input(Input.Document)
  @value(
    Transform<
      Transforms.flattenOne,
      Each<Root<Input.DocumentItem[]>, Input.DocumentItem.lines>
    >
  )
  model Result is ResultValueItem[];
}
