---
title: TypeSpec
description: Write a query in TypeSpec and see what JSON it produces.
---

Start with what you want back. If you want an object with a `code` field,
write that model and put `@value(Row.sku)` on `code`. Your editor can
suggest fields from `Row`, and the compiler can catch a mapping that
puts an array into a string field.

## Compile a query

With `@typespec/compiler` and `@common-query/typespec` installed, save
this as `main.tsp`. It reads `sku` from the input and returns it as `code`.

```typespec
import "@common-query/typespec";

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
tsp compile main.tsp --emit @common-query/typespec
```

If you installed `tsp` locally, run it through your package manager with
`pnpm exec tsp compile main.tsp --emit @common-query/typespec`.
The emitter writes `Inventory.query.json`.

```json
{
  "commonQueryVersion": "0.1.0",
  "query": {
    "code": {"$field": "sku"}
  }
}
```

Notice where `@value(Row.sku)` ends up. It becomes `{"$field": "sku"}`
under `code`. Pass the whole query and `{"sku": "A123"}` to a runtime
and you'll get back `{"code": "A123"}`. [Run this query](/runtimes/#run-an-emitted-query)

## Decorators

| Decorator | Where it goes | What it declares |
| --- | --- | --- |
| `@query(commonQueryVersion, metadata?, requires?)` | Output model, scalar, or model property | The CommonQuery grammar version and optional query metadata or requirements. |
| `@input(source)` | Same declaration as `@query` | The required TypeSpec type of the entire decoded input, also known as `$$ROOT`. |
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
import "@common-query/typespec";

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
[Input, emitted query, and result](https://github.com/widal001/common-query/tree/main/fixtures/evaluation/valid/object/object/nest-flat-fields)

## Build expressions

Add `using CommonQuery.Expr;` to use templates like `Each` and `When`
by name.

- **Read a nested field.** `Property<Order.customer, Customer.name>` reads
  the customer's name. You get a compiler error if `name` doesn't belong
  to the type of `Order.customer`. Use `Field<Path, Value>` when you only
  have a path string.
- **Work with rows.** In `Each`, `Filter`, or `Sort`, a field reference points
  into the current row. Use `Current<Value>` for that whole row, or
  `Root<Value>` if you need the original input from inside the loop.
- **Choose what to return.** Use `When<Condition, Then, Else>` for a
  conditional value. Leave out `Else` if a false condition should leave
  an optional output field out.
- **Call your own function.** Declare a transform on an enum member so the
  compiler can check the input and parameters. Register your callback in
  the runtime with the enum member's string value. [Transform example](/typespec-examples/#check-text-with-a-registered-transform)

## Validate emitted queries

If your app needs to validate a query file, use the Draft 2020-12 schema
at `@common-query/typespec/query.schema.json`. Validate the whole file,
including the version and any metadata or requirements, then pass the
parsed object to the runtime.
