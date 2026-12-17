import "@common-query/core";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model DocumentShipping {
    postal_code: string;
    city: string;
  }

  model Document {
    shipping: DocumentShipping;
  }
}

namespace Output {
  model ResultValueShipping {
    @value(Input.DocumentShipping.postal_code)
    zip: string;

    @value(Input.DocumentShipping.city)
    city: string;
  }

  @query(Versions.v0_1_0, #{ title: "Rename nested fields" })
  @input(Input.Document)
  model Result {
    @value(Input.Document.shipping)
    shipping: ResultValueShipping;
  }
}
