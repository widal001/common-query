import "@common-query/typespec";
import "#fixture-transforms";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentShipment {
    status: string;
    carrier: string;
  }

  model DocumentMetadata {
    batch: numeric;
  }

  model Document {
    id: string;
    shipment: DocumentShipment;
    metadata: DocumentMetadata;
  }
}

@transforms(FixtureTransforms.Registry)
namespace Output {
  alias Transforms = FixtureTransforms.Registry;

  model ResultValueShipment {
    status: string;
    carrier: string;
  }

  model ResultValueMetadata {
    batch: numeric;
  }

  model ResultValue {
    id: string;
    shipment: ResultValueShipment;
    metadata: ResultValueMetadata;
  }

  model Result {
    @query(Versions.v0_1_0, #{ title: "Replace a field and keep the rest" })
    @input(Input.Document)
    @value(
      Transform<
        Transforms.setPath,
        Root<Input.Document>,
        #{ path: #["shipment", "status"], replacement: "ready" }
      >
    )
    value: ResultValue;
  }
}
