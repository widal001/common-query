import "@common-query/typespec";
import "#fixture-transforms";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentRowsItemDetail {
    internalNotes: string;
    count: numeric;
  }

  model DocumentRowsItem {
    id: string;
    internalNotes?: string;
    detail?: DocumentRowsItemDetail;
  }

  model Document {
    internalNotes: string;
    rows: DocumentRowsItem[];
  }
}

@transforms(FixtureTransforms.Registry)
namespace Output {
  alias Transforms = FixtureTransforms.Registry;

  model ResultValueRowsItemDetail {
    count: numeric;
  }

  model ResultValueRowsItem {
    id: string;
    detail?: ResultValueRowsItemDetail;
  }

  model ResultValue {
    rows: ResultValueRowsItem[];
  }

  model Result {
    @query(Versions.v0_1_0, #{ title: "Remove a key at any depth" })
    @input(Input.Document)
    @value(
      Transform<
        Transforms.removeKeyRecursive,
        Root<Input.Document>,
        #{ key: "internalNotes" }
      >
    )
    value: ResultValue;
  }
}
