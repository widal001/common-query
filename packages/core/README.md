# CommonQuery for TypeSpec

Start with the type you want back. Put `@query` on it, use `@input` to show
what goes in, and use `@value` to show how to fill the result. Pick the
grammar version from `CommonQuery.Versions` and find expression templates
like `Each` and `When` in `CommonQuery.Expr`.

[Decorator guide](../../website/src/content/docs/typespec.md) · [TypeSpec, JSON, and sample results](../../website/src/content/docs/typespec-examples.md)

## Follow an operator through core

Start at [the library entry point](lib/main.tsp). The [serialized vocabulary](lib/vocabulary/index.tsp)
defines the wire format and the [authoring library](lib/authoring/index.tsp)
provides templates and decorators.

For `$each`, the [operator and its arguments](lib/vocabulary/collections/each.tsp)
include the evaluation rules. [Semantic enums and decorators](lib/semantics.tsp)
define which values are allowed. The [Each template](lib/authoring/collections.tsp)
defines how TypeSpec authors use it.

Run `pnpm build` in this package. The generator reads the operator shape and
its annotations into `dist/reference.json`. Resolve `schema` and each
`schemaRef` relative to that file to reach `dist/schema/Query.json` and
the matching definition. The package ships its own `tspconfig.yaml` to enable
auto-decorators locally. Consumers do not need to turn them on.

[`$field`](lib/vocabulary/values/field.tsp) demonstrates a direct value.
`$each` demonstrates named arguments. Both appear in
`@common-query/core/reference.json`. The website reads this manifest to
generate a page per annotated expression. Each example points to a shared
fixture with a TypeSpec program, a query, input and expected output.

Version projections, automatic template
links and position support checks remain open. The prototype leaves null
inputs and missing mapped values unspecified.

Keep one `main.tsp` under `lib/`. The language server starts at the nearest
`main.tsp`, so family imports use `index.tsp` to retain access to the shared
`Expression` union and JavaScript decorators. Run `pnpm build:emitter` after
a fresh checkout to create the imported `dist/index.js`.

## Build an object query

Say you want to rename `sku`, keep the location if it's present, and
pull out the variant labels. Put `@value` on each field to show how to
fill it. Here, `When` leaves out `location` if the input has no `bin`.

```typespec
import "@common-query/core";
using CommonQuery;
using CommonQuery.Expr;

model Variant { label: string; }
model Row {
  sku: string;
  bin?: string;
  variants: Variant[];
}

@query(Versions.v0_1_0, #{
  title: "Inventory field selection",
  version: "2.0.0",
})
@input(Row)
model Inventory {
  @value(Row.sku)
  code: string;

  @value(When<Exists<Row.bin>, Row.bin>)
  location?: string;

  @value(Each<Row.variants, Variant.label>)
  labels: string[];
}
```

Run `pnpm exec tsp compile main.tsp --emit @common-query/core` to write
`Inventory.query.json`. [Inventory input, serialized query, and output](../../fixtures/evaluation/valid/object/object/inventory/README.md)

For a nested object like `shipping`, define the fields inline or give
the child model a name if you plan to reuse it. Put `@value` on the
child fields. They use the same input as the parent model.
[Build a shipping object from flat fields](../../fixtures/evaluation/valid/object/object/nest-flat-fields/README.md)

## Return a scalar or a collection

If you only want the invoice total, put all three decorators on the
scalar. Compile this to `InvoiceTotal.query.json` and the runtime gives
you a number.

```typespec
import "@common-query/core";
using CommonQuery;
using CommonQuery.Expr;

model Line { amount: numeric | null; }
model Invoice { lines: Line[]; }

@query(Versions.v0_1_0, #{
  title: "Sum a field across a nested array",
})
@input(Invoice)
@value(Sum<Each<Invoice.lines, Line.amount>>)
scalar InvoiceTotal extends numeric;
```

[Invoice input, serialized query, and output](../../fixtures/evaluation/valid/object/number/sum-nested-row-field/README.md)

You can also put the decorators on a model property if you want the
property's value directly. Here, that gives you an array of ready rows.

```typespec
import "@common-query/core";
using CommonQuery;
using CommonQuery.Expr;

model Row { ready: boolean; }

model ReadyRows {
  @query(Versions.v0_1_0)
  @input(Row[])
  @value(Filter<Root<Row[]>, Row.ready>)
  result: Row[];
}
```

This emits `ReadyRows.result.query.json` and returns the filtered array.
Use `Root<Value>` to refer to the entire input with its TypeSpec type.
Use `Property<Source, Member>` to read a nested property. For example,
`Property<CatalogEntry.item, CatalogItem.name>` checks that `name` belongs to the
model at `CatalogEntry.item`. The emitter writes the serialized path.
`Field<Path, Value>` is available for input keys whose shape is only known
at runtime.

## Checks on mappings

If you point to a field on the wrong model or try to put a list into a
string field, the compiler catches it. Use `Each` when you need to read
a field from every item in a list.

## Fixture programs

Every positive evaluation fixture has a `query.tsp` next to its input,
serialized query, and expected output. The programs use `Input` and `Output`
namespaces so references show which side of the mapping they belong to.

The [array row projection](../../fixtures/evaluation/valid/array/array/rename-fields-per-object/query.tsp)
uses a named array model as the query result. `Each` establishes the row scope,
and the inline output item declares its field mappings with `@value`.

Run `pnpm --filter @common-query/core test` from the repository root to
compile each program and compare its emitted query with the adjacent fixture.

## Register transforms

If a query needs a function your app provides, give the function a name
and describe what it expects in an enum. Use `@transforms` to attach the
enum to the query or its namespace.

```typespec
enum TextTransforms {
  @transform(string, { pattern: string })
  regexMatch: "regex-match",
}

alias MatchesSku<Value> = Transform<
  TextTransforms.regexMatch,
  Value,
  #{ pattern: "^SKU-[A-Z][0-9]{3}$" }
>;

@transforms(TextTransforms)
@query(Versions.v0_1_0)
@input(Row)
@value(MatchesSku<Row.sku>)
scalar IsSku extends boolean;
```

The query lists `regex-match` in `requires.transforms`. Register your
function under that name when you run the query. For more input and
parameter types, see the [shared transform registry](../../fixtures/evaluation/transforms.tsp).

## Query schema

Use `@common-query/core/query.schema.json` to validate a query file
before you hand it to a runtime. The Draft 2020-12 schema checks the
grammar version, query expression, and any metadata or requirements.
A transform requirement can describe its input under `value` and its
named parameters under `params`.

If you're working on the package, `pnpm build` compiles the emitter and
generates `dist/schema/Query.json` from `lib/vocabulary/index.tsp`. The fixture
tests validate the emitted queries against that schema.
