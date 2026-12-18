import "@common-query/core";
import "#fixture-transforms";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Row { ok?: boolean; amount?: numeric; }
  model Document {
    rows: Row[];
    flag?: boolean;
    amount?: numeric;
    places?: int32;
    flags?: boolean[];
  }
}

namespace Output {
  @transforms(FixtureTransforms.Registry)
  @query(Versions.v0_1_0, #{ title: "Missing list operands" })
  @input(Input.Document)
  model Result {
    @value(And<Each<Input.Document.rows, Input.Row.ok>>)
    all: boolean;
    @value(Or<Each<Input.Document.rows, Input.Row.ok>>)
    any: boolean;
    @value(Not<Input.Document.flag>)
    not: boolean;
    @value(Filter<Input.Document.rows, Input.Row.ok>)
    selected: unknown;
    @value(Sum<Each<Input.Document.rows, Input.Row.amount>>)
    sum: numeric;
    @value(Subtract<20, Each<Input.Document.rows, Input.Row.amount>>)
    balance: numeric;
    @value(Multiply<Each<Input.Document.rows, Input.Row.amount>>)
    product?: numeric;
    @value(Multiply<[null, Input.Document.amount]>)
    mixedProduct?: numeric | null;
    @value(Count<Each<Input.Document.rows, Input.Row.amount>>)
    count: numeric;
    @value(Each<Input.Document.rows, Input.Row.amount>)
    items: unknown;
    @value([[Input.Document.amount, null]])
    nested: unknown;
    @value(Round<2.6, Input.Document.places>)
    rounded: numeric;
    @value(And<Input.Document.flags>)
    missingList?: boolean;
    @value(Transform<FixtureTransforms.Registry.last, [1, Input.Document.amount]>)
    external: unknown;
  }
}
