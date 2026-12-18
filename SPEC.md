# CommonQuery specification

**Status:** Draft. This document describes the language and runtime interfaces under design. The current runtimes evaluate the shared fixtures, including root expressions, and implement a subset of the vocabulary. The generated public query schema validates saved queries, including general root expressions. The TypeSpec tests also generate the saved fixture queries through the public authoring API. See the [runtime documentation](website/src/content/docs/runtimes.md) and [TypeSpec package](packages/core) for implementation coverage.

CommonQuery describes queries and mappings as JSON. The same query can process parsed data from different sources. For example, JSON records and CSV rows can feed the same inventory mapping.

## Query input and result

A query is one JSON expression evaluated against one parsed JSON value. The input can be an object, array, string, number, boolean, or null. Format adapters supply parsed values, so a CSV reader and a JSON reader can pass the same array of records to the same query.

On success, a query returns at most one JSON value. The expression at the root determines its shape. For example, on input `[{"amount":10},{"amount":20}]`:

| Query | Result |
|---|---|
| `{"$get":"$$INPUT"}` | `[{"amount":10},{"amount":20}]` |
| `{"$each":{"items":{"$get":"$$INPUT"},"return":{"$get":"amount"}}}` | `[10,20]` |
| `{"$sum":{"$each":{"items":{"$get":"$$INPUT"},"return":{"$get":"amount"}}}}` | `30` |
| `{"firstAmount":{"$get":"[0].amount"}}` | `{"firstAmount":10}` |
| `null` | `null` |

An array result is one value, even when it is empty or its items are processed incrementally. Emitting multiple independent results is reserved for a future release.

A missing root result means the evaluation succeeded with no value. An explicit `null` is a present JSON value. The runtime reports presence separately from both the parsed value and an evaluation error.

## Saved query documents

A query is a versioned JSON object that contains an expression. The same object is used in memory and in serialized form. The runtime accepts the parsed object and evaluates the expression under `query`.

| Field | Purpose |
|---|---|
| `commonQueryVersion` | Required SemVer 2.0.0 string identifying the CommonQuery language contract, such as `"0.1.0"`. Package releases have their own versions. |
| `query` | Required expression to evaluate. It can have any shape allowed by the expression grammar. |
| `metadata` | Optional descriptive JSON object. Titles, descriptions, tags, and application annotations belong here. An application may record the revision of a particular query as `metadata.version`. Runtimes ignore it when checking compatibility. |
| `definitions` | Reserved for named, reusable expressions defined in the saved document. |
| `requires` | Declares execution features and named transforms needed by the query. |

Readers check version compatibility and required features before evaluating the query. Readers can ignore metadata they do not recognize. For a new optional top-level field to work with an older reader, ignoring it must leave the query's meaning unchanged. A writer that uses a field to change evaluation declares the corresponding capability in `requires.features`. A reader that lacks a required capability or transform reports an error before evaluation. Within the versions a reader supports, unknown top-level fields are otherwise ignorable. An older reader can still read its existing documents after a compatible addition. [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html)

### Reusable definitions (deferred)

The proposed `definitions` object maps names to parameter declarations and expression bodies. Each entry in a definition's `params` object maps a parameter name to a valid Draft 2020-12 JSON Schema. Use the established schema vocabulary for constraints such as `type`, `required`, `enum`, and `items`. Keep the first examples self-contained so a saved query can be checked without retrieving another document. [JSON Schema Draft 2020-12](https://json-schema.org/draft/2020-12)

In the first design, every declared parameter is required. A proposed `$call` evaluates named `args` in the caller's scope and validates the resulting values before evaluating the body. Unknown or missing arguments are errors. A body reads arguments through `$param`, which takes the parameter name and optional path steps. The caller passes any data it needs from the root or an enclosing scope explicitly. Definitions can call other definitions, and cycles are rejected.

This illustrative document selects rows whose quantity is below their reorder threshold. It uses reserved fields and proposed expression words.

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": { "title": "Reorder list" },
  "requires": { "features": ["definitions"] },
  "definitions": {
    "needsReorder": {
      "params": {
        "quantity": { "type": "number" },
        "reorderAt": { "type": "number" }
      },
      "body": {
        "$is": {
          "left": { "$param": "quantity" },
          "operator": "lt",
          "right": { "$param": "reorderAt" }
        }
      }
    }
  },
  "query": {
    "$filter": {
      "items": { "$get": "$$INPUT" },
      "where": {
        "$call": {
          "name": "needsReorder",
          "args": {
            "quantity": { "$get": "quantity" },
            "reorderAt": { "$get": "reorderAt" }
          }
        }
      }
    }
  }
}
```

### Registered transforms

Reusable definitions and registered transforms share the same schema-based validation model. A definition supplies a CommonQuery expression body. A transform supplies an implementation through the calling application's registry. A saved document can declare a transform's input schema and named parameter schemas in `requires.transforms`, keyed by the name used in `$transform`. This lets a reader check that it can resolve the dependency and lets tools validate arguments using the same schema vocabulary as definitions. A declaration in the file specifies the expected contract. The application still supplies the code.

For example, this document requires a transform that formats a timestamp string. Its declaration describes the main input in `value` and the named options in `params`.

```json
{
  "commonQueryVersion": "0.1.0",
  "requires": {
    "transforms": {
      "format-utc-date": {
        "value": { "type": "string" },
        "params": { "pattern": { "type": "string" } }
      }
    }
  },
  "query": {
    "$transform": {
      "name": "format-utc-date",
      "value": { "$get": "shippedAt" },
      "params": { "pattern": "yyyy-MM-dd" }
    }
  }
}
```

Keep the two call forms for the first design. `$call` passes named expression arguments to a definition. `$transform` passes one evaluated value and optional literal JSON parameters to a registered implementation. Bundled and third-party transforms use the same registration and validation path. We can revisit a shared call syntax if the fixtures show equivalent calls are hard to move between definitions and registered transforms.

## Runtime and formats

The runtime evaluates a parsed query against parsed input in memory. Runtimes currently support `commonQueryVersion` `0.1.0`. The runtime checks required features and registrations before it evaluates the expression. Before calling a declared transform, it validates the parsed value and checks that the call supplies exactly the declared parameters with matching values. Transform schemas should be self-contained Draft 2020-12 schemas. It returns a parsed result and its presence. It has no responsibility for opening files, choosing formats, or writing bytes.

A format uses `parse` to turn text or bytes into a JSON-compatible value and `serialize` to turn a value back into text or bytes. Bundled and third-party formats use the same interface. A caller such as a CLI, REST API, or ETL pipeline chooses formats for the query, input, and result. For example, a CLI can parse a query from JSON, parse CSV rows into an array of objects, evaluate that array, and serialize the result with a JSON format.

When evaluation produces no value, the caller handles the absence without calling `serialize`. A CLI can create a zero-byte file in that case. An empty file contains no JSON value. An explicit `null` result goes through the JSON serializer and is written as `null`.

For Go, the general entry point is `EvaluateQuery(document, input any, options ...EvaluateOptions) (result any, present bool, err error)`. A missing root result is `(nil, false, nil)`. A present JSON null is `(nil, true, nil)`. The evaluator's missing marker stays private. Pass an optional `EvaluateOptions` to supply transforms for a call. The Go package exposes `ParseData` and `SerializeData` for JSON and accepts custom formats through `ParseDataWith` and `SerializeDataWith`.

## Expressions

- **One argument:** the word takes it directly. `{ "$not": <expr> }`
- **Several arguments:** the word takes an object of named arguments. `{ "$divide": { "value": <expr>, "by": <expr> } }`
- **A list of arguments:** the word takes a list expression. `{ "$sum": [<expr>, <expr>] }`
- **A plain string, number, boolean, or null** is a literal wherever an expression goes. `$literal` is only needed for a literal list or object.
- **An array** is a list. In a mapping, it's also how repeated elements are written.
- **An object without a `$` key** constructs an object. Each key names a property in the result.

## Missing values and errors

A lookup of an absent field produces no value. Object expressions omit properties whose expressions produce no value. Present values pass through unchanged, including JSON `null`, an empty string, and an empty array. A missing array item stays missing during evaluation and becomes `null` at the JSON boundary so the array keeps its positions.

| Expression | Input | Result |
|---|---|---|
| `{"code":{"$get":"sku"}}` | `{}` | `{}` |
| `{"code":{"$get":"sku"}}` | `{"sku":null}` | `{"code":null}` |
| `[{"$get":"sku"}]` | `{}` | `[null]` |
| `{"$get":"sku"}` | `{}` | No result |

Arithmetic accepts numbers and decimal strings. Empty strings are invalid. Each operation returns a finite binary64 number. Division by zero is an error. Missing and null are distinct. `$exists` returns true for every present value, including null.

## Paths

```json
{ "$get": "warehouse.address.state" }
```

- A path is field names joined by `.`, read from the current scope.
- A path never crosses a list. `[i]` selects one item and the path can go on (`sites[0].name`, `codes[-1]`). Use `$filter` with `$$INDEX` to select a range.
- Use `$each` to map a list's items: `{ "$each": { "items": { "$get": "lines" }, "return": { "$get": "amount" } } }`.
- `$each`, `$filter`, and `$sort` open a scope per item. Their `items` expressions are evaluated in the enclosing scope, and `return`, `where`, and `by` are evaluated in each item's scope.

**Scope references.** A plain field path reads from the current scope. A named scope can also be used alone to read that entire value, or followed by path steps to read part of it.

| Reference | Reads |
|---|---|
| `$$CURRENT` | The current value. It starts as the input and becomes the current item inside `$each`, `$filter`, or `$sort`. |
| `$$INPUT` | The original input, including from inside a nested `$each`, `$filter`, or `$sort`. |
| `$$INDEX` | The zero-based position in the innermost collection. Missing outside a collection. |
| `$$TARGET` | Proposed. The output values in a query that supports target references. |
| `$$DATA` | Reserved. Reference data provided by the caller. |
| `$$DOCUMENT` | Reserved. Values stored with the query document. |

- Scope names are special only at the start of a path. A later step such as `query.$field` reads that exact key. In constructed objects, double a leading dollar sign to emit it literally.
- The evaluator leaves its input unchanged.
- `$$THIS` and `$$PARENT` are reserved.
- A bracketed, quoted step can read a field literally named like a scope, such as `["$$TARGET"]`.
- Field references use `{"$get": …}`. A plain string is a literal.

**Proposed output dependencies.** A query that declares `target-references`
in `requires.features` can use `$$TARGET` to read calculated output fields.
Evaluate a field's dependencies before evaluating the field itself, independent
of JSON key order. A cyclic dependency is an evaluation error. The
[invoice examples](fixtures/evaluation/proposed/README.md) illustrate a chain
and a cycle. The scope of target references inside nested objects and collections
still needs a decision.

## Vocabulary

The TypeScript, Python, and Go runtimes implement the expressions below.

| Word | Argument | Result |
|---|---|---|
| `$get` | path | The value at the path |
| `$literal` | any JSON | That value |
| `$is` | `{ left, operator, right }` | Use eq, lt, lte, gt, gte, in (array membership) or like (case-sensitive whole-string matching with % and _ wildcards). Use `$not` to negate a comparison. Guard missing operands with `$exists` when needed. |
| `$exists` | expr | Whether the expression produces a value, including null or empty values |
| `$and`, `$or` | An expression that evaluates to a list of booleans | Whether every or any entry is true, respectively |
| `$not` | expr | Whether the entry doesn't hold |
| `$if` | `{ condition, then, else? }` | The selected branch, or no value when the condition is missing or false and there is no `else` |
| `$lookup` | `{ value, in, else? }` | Read an exact key from a dictionary expression, or evaluate the fallback if absent |
| `$sum` | list | The sum of the entries |
| `$subtract` | `{ value, minus }` | Subtract one number or each number in a list from `value` |
| `$multiply` | list | The product |
| `$divide` | `{ value, by }` | The quotient. Division by zero is an error |
| `$round` | `{ value, places? }` | Rounded with ties away from zero to `places` (default 0) |
| `$count` | An expression that evaluates to a list | The array length, including entries that are null or empty |
| `$each` | `{ items, return? }` | A list: `return` once per item, in its scope, or the items themselves |
| `$filter` | `{ items, where }` | The original items for which `where` evaluates to true, in input order |
| `$sort` | `{ items, by? }` | Supply a nonempty list of `{ value, order? }` criteria. Ascending by default. Null and missing tie for last in either direction. Equal keys retain input order. |
| `$transform` | `{ name, value, params? }` | The value, changed by a transform the program registered |

Use `$$INDEX` for collection positions. Arithmetic or a transform can derive other numbering formats.

`$lookup` evaluates `value` and `in` in the enclosing scope.
The `in` expression produces a dictionary, which can come from a literal,
constructed object, or dynamic reference. Look up a single exact string key, so a
code like `"A.1"` stays intact. A missing key produces no value unless an
`else` expression is provided. An explicitly null entry is present and is
returned unchanged. Use `else` for expression fallbacks consistently with
`$if`. Future shared data and document constants can supply the dictionary
through their ordinary references.

To count only matching items, pass a `$filter` expression to `$count`.

`$each`, `$filter`, and `$sort` preserve an empty input array as an empty result, and a missing source produces no value. A filter predicate must return a boolean or missing. `$and` of an empty array is true, and `$or` of an empty array is false.

The draft `$sort` supports one key per item. Keys must be all numbers or all strings. Numbers sort numerically and strings sort by Unicode code point. Missing keys, null keys, and mixed key types produce an error. An empty list returns an empty list. A global sort may need the full collection before it can return a result.

Arithmetic is intended to use exact decimal values. A numeric input can be represented as a JSON number or, where an operator accepts it, as a decimal string to preserve precision.

Applications register named transforms used by `$transform`. The query stores the transform name and its arguments so it can be saved and reused.

## Authoring and validation

A query can be written directly as JSON or generated by the [TypeSpec library](packages/core). The library provides expression templates and checks source paths, item scopes, and compatibility with target types. The [serialized vocabulary](packages/core/lib/vocabulary/index.tsp) drives the JSON Schema. [Shared fixtures](fixtures) exercise implementations across runtimes.

A future TypeSpec emitter feature could use `@typespec/versioning` to emit one
query artifact per supported application revision and populate each artifact's
`metadata.version` from that revision. For now, authors set `metadata.version`
explicitly when they want to record a query revision. The emitted
`commonQueryVersion` independently identifies the grammar the runtime should use.

## Open design work

### Value interpretation and conversion

An experimental optional `as` argument on `$is` specifies how
both operands are interpreted. The first supported interpretation is `decimal`,
which requires the `typed-comparisons` capability. The TypeSpec emitter adds
this requirement automatically. Explore the same argument on each `$sort`
criterion. Preserve type-sensitive equality and membership by default, so
numeric-looking identifiers retain their meaning.

```json
{ "$is": { "left": { "$get": "amount" }, "operator": "gt", "right": 0, "as": "decimal" } }
```

Decimal interpretation compares exact numeric values using the existing
decimal parsing rules. Date and datetime interpretation are anticipated, with
calendar dates and instants treated separately. The first implementation
supports equality, array membership and ordering.
Date interpretations and typed sorting remain open.

A future `$cast` expression could explicitly convert an output value using
`{ value, type }`. Standard transforms are another option for conversions that
change the serialized output. Defer choosing a conversion interface until there
are concrete use cases beyond comparison and ordering.

### Feature maturity

Introduce structured maturity metadata in the core library so the schema,
expression catalog and individual reference pages can communicate feature status
from the same source. Use the following enum values:

| Status | Meaning |
|---|---|
| `reserved` | A keyword set aside for future use, such as `$$PARENT`. |
| `proposed` | Draft syntax and semantics available for review, such as `$pipe` and `$merge`. |
| `experimental` | An implemented feature subject to change. |
| `stable` | A supported feature with compatibility guarantees. |
| `deprecated` | A supported feature intended for eventual removal. |

Record runtime availability separately from maturity. Apply maturity to
extensions to existing expressions, such as `as`, as well as whole expressions.
The website should display their status and offer playground examples only where
the selected runtime supports the feature. Required feature declarations remain
the mechanism for checking runtime compatibility.

### Missing boolean operands

Agreed behavior for the next runtime revision: a missing value in a boolean
context is false. This applies to individual operands of `$and` and `$or`, the
operand of `$not`, the condition of `$if`, and the predicate of `$filter`.
Consequently, `$not` of missing is true, a missing condition selects `else`
(or produces no value when there is no `else`), and a missing predicate excludes
the item. Explicit null and other present non-boolean values remain errors.
Empty arrays retain their identities: `$and: []` is true and `$or: []` is false.
A missing list as a whole produces no value.

### Missing values in intermediate results

Preserve missing entries and their positions in intermediate lists, including
arrays of expressions and results of `$each`. Consuming handlers interpret missing
entries according to their own semantics. Normalize missing list entries to null
recursively at the public result boundary and when passing JSON values to external
transforms. Missing object properties remain omitted. A missing transform input
as a whole continues to propagate without invoking the transform.

This direction is provisional until shared fixtures demonstrate consistent
behavior across runtimes, readable implementations, and acceptable performance.
If the additional distinction proves impractical, reconsider normalizing missing
entries to null during list construction before stabilizing the behavior.

### Missing arithmetic operands

Skip missing additive contributions in `$sum` and missing deductions in
`$subtract`. A missing starting value or multiplicative factor produces no value,
as does a missing dividend, divisor, or value to round. A missing `places`
argument to `$round` defaults to zero, just like an omitted argument. A missing
list as a whole produces no value for list-only handlers. Since `minus` accepts
a scalar or a list, an absent `minus` expression is treated as an absent
deduction. Explicit null retains its existing arithmetic semantics. When both null and missing are present and an operation propagates
missing, missing takes precedence regardless of operand order.

### Invalid typed comparisons

For the experimental `as` argument, TypeSpec diagnoses operands known to be
incompatible with the selected interpretation at compile time. The runtime
reports an error for a present non-null operand that cannot be interpreted as
a decimal. Revisit this behavior before stabilization if practical usage
suggests a better way to prevent silent incorrect comparisons. Missing operands
continue to make comparisons false, independently of the selected type.

### Other proposals

- Input field paths match parsed keys exactly. Serialized query fields such as `commonQueryVersion` use the same spelling across languages. As a future consideration, callers may want an explicit step for converting key styles such as camelCase and snake_case at the data boundary. Any such conversion needs a rule for collisions, for example when both `userId` and `user_id` occur.
- Object exclusion (`$exclude`) is deferred.
- Grouping is a planned collection operation. Its syntax and behavior are still under discussion.
- Named definitions and their call syntax are designed in [Saved query documents](#saved-query-documents). Their schemas, reference resolution, and runtime implementation are deferred.
- Emitting multiple independent results is deferred. A query can return a collection, and a caller can consume that collection incrementally.
