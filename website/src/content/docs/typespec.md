---
title: TypeSpec
description: Write a query in TypeSpec and see what JSON it produces.
---

Start with what you want back. If you want an object with a `code` field,
write that model and put `@value(Row.sku)` on `code`. Your editor can
suggest fields from `Row`, and the compiler can catch a mapping that
puts an array into a string field.

## Compile a query

With `@typespec/compiler` and the preview build of `@common-query/core` installed, save
this as `main.tsp`. It reads `sku` from the input and returns it as `code`.

```typespec
import "@common-query/core";

using CommonQuery;

model Row {
  sku: string;
}

@query(Versions.v0_1_0)
@input(Row)
model Inventory {
  @value(Row.sku)
  code: string;
}
```

```sh
tsp compile main.tsp --emit @common-query/core
```

If you installed `tsp` locally, run it through your package manager with
`pnpm exec tsp compile main.tsp --emit @common-query/core`.
The emitter writes `Inventory.query.json`.

```json
{
  "commonQueryVersion": "0.1.0",
  "query": {
    "code": {"$get": "sku"}
  }
}
```

Notice where `@value(Row.sku)` ends up. It becomes `{"$get": "sku"}`
under `code`. Pass the whole query and `{"sku": "A123"}` to a runtime
and you'll get back `{"code": "A123"}`. [Run this query](/runtimes/#run-an-emitted-query)

See [paths and scopes](/paths/) for the scope accessors used in emitted queries.

## Decorators

| Decorator | Where it goes | What it declares |
| --- | --- | --- |
| `@query(commonQueryVersion, metadata?, requires?)` | Output model, scalar, or model property | The CommonQuery grammar version and optional query metadata or requirements. |
| `@input(source)` | Same declaration as `@query` | The required TypeSpec type of the entire decoded input, also known as `$$INPUT`. |
| `@value(expression)` | Output field or result declaration | The source field, literal, or expression that produces the value. |
| `@transform(input, params?)` | Transform enum member | The input type and optional parameter model for a named callback. |
| `@transforms(registry)` | Query declaration or enclosing namespace | The enum of transforms available to the query. Used members are emitted under `requires.transforms`. |

Put `@query` and `@input` on the declaration you want the query to return.
For an object, put `@value` on each field so you can see where it comes
from. For a scalar, named array, or model property, put `@value` right
under `@input` to compute the whole result. A query declared on a property
like `ReadyRows.result` emits `ReadyRows.result.query.json`.

`@input` describes the entire input. The example defines its own `Row`
so you can paste it into a file and compile it. In your project, you can
pass a model you already have, an array like `Row[]`, or a scalar like
`string`. The compiler uses that type to check the fields you reference.

Pick a grammar version from `CommonQuery.Versions`. The runtime reads it
from `commonQueryVersion`. If you want to track revisions of your own
query, use `metadata.version`.

## Build a nested object

If you only use the nested object here, you can define it inline. Its
`@value` expressions still read from the same input row.

```typespec
import "@common-query/core";

using CommonQuery;

model Row {
  shipCity: string;
  shipState: string;
}

@query(Versions.v0_1_0)
@input(Row)
model Result {
  shipping: {
    @value(Row.shipCity)
    city: string;

    @value(Row.shipState)
    state: string;
  };
}
```

You can still put `@value` on the parent property when you want to pass
through an existing object or choose an object with an expression.
[Explore more mappings](/typespec-examples/)

## Build expressions

Add `using CommonQuery.Expr;` to use templates like `Each` and `If`
by name.

- **Read a nested field.** `Path<[Order.customer, Customer.name]>` reads
  the customer's name. You get a compiler error if `name` doesn't belong
  to the type of `Order.customer`. Use `Get<Path, Value>` when you only
  have a path string.
- **Work with rows.** In `Each`, `Filter`, or `Sort`, a field reference points
  into the current row. Use `$$CURRENT<Value>` for that whole row, or
  `$$INPUT<Value>` if you need the original input from inside the loop.
- **Choose what to return.** Use `If<Condition, Then, Else>` for a
  conditional value. Leave out `Else` if a false condition should leave
  an optional output field out.
- **Call your own function.** Declare a transform on an enum member so the
  compiler can check the input and parameters. Register your callback in
  the runtime with the enum member's string value. [Transform example](/typespec-examples/#check-text-with-a-registered-transform)

## Reuse a nested mapping

Select the source once. The compiler resolves each child property relative to that source. Both addresses below use the same mapping. If the work address is absent, its constant label is omitted along with the address.

```typespec
model Address { city: string; }
model Input { home: Address; work?: Address; }
model Card {
  kind: "address";
  @value(Address.city) label: string;
}

@query(Versions.v0_1_0)
@input(Input)
model Contacts {
  @value(Input.home) home: Card;
  @value(Input.work) work?: Card;
}
```

## Validate emitted queries

If your app needs to validate a query file, use the Draft 2020-12 schema
at `@common-query/core/query.schema.json` or [download the complete schema](/reference/schema/Query.json). Validate the whole file,
including the version and any metadata or requirements, then pass the
parsed object to the runtime.

The schema bundles its definitions under `$defs`. The `x-metadata` objects
describe evaluation rules. If your validator rejects unknown keywords in
strict mode, register `x-metadata` as an annotation.

The separate [reference index](/reference/reference.json) includes TypeSpec
source for each handler and links back to the schema. Validation only needs
the schema.
