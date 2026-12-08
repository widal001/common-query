import "@common-query/typespec";
import "#fixture-transforms";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentCustomer {
    name: string;
    email: string;
  }

  model Document {
    id: string;
    customer: DocumentCustomer;
    note: null;
  }
}

@transforms(FixtureTransforms.Registry)
namespace Output {
  alias Transforms = FixtureTransforms.Registry;

  model ResultValueCustomer {
    name: string;
  }

  model ResultValue {
    id: string;
    customer: ResultValueCustomer;
    note: null;
  }

  model Result {
    @query(Versions.v0_1_0, #{ title: "Remove a field and keep the rest" })
    @input(Input.Document)
    @value(
      Transform<
        Transforms.removePath,
        Root<Input.Document>,
        #{ path: #["customer", "email"] }
      >
    )
    value: ResultValue;
  }
}
