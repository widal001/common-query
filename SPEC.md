# CommonQuery specification

**Status:** Draft. This document describes the language and runtime interfaces under design. The current runtimes evaluate the shared fixtures, including root expressions, and implement a subset of the vocabulary. The generated public query schema validates saved queries, including general root expressions. The TypeSpec tests also generate the saved fixture queries through the public authoring API. See the [runtime documentation](website/src/content/docs/runtimes.md) and [TypeSpec package](packages/typespec) for implementation coverage.

CommonQuery describes queries and mappings as JSON. The same query can process parsed data from different sources. For example, JSON records and CSV rows can feed the same inventory mapping.

## Query input and result

A query is one JSON expression evaluated against one parsed JSON value. The input can be an object, array, string, number, boolean, or null. Format adapters supply parsed values, so a CSV reader and a JSON reader can pass the same array of records to the same query.

On success, a query returns at most one JSON value. The expression at the root determines its shape. For example, on input `[{"amount":10},{"amount":20}]`:

| Query | Result |
|---|---|
| `{"$field":"$$ROOT"}` | `[{"amount":10},{"amount":20}]` |
| `{"$each":{"items":{"$field":"$$ROOT"},"map":{"$field":"amount"}}}` | `[10,20]` |
| `{"$sum":{"$each":{"items":{"$field":"$$ROOT"},"map":{"$field":"amount"}}}}` | `30` |
| `{"firstAmount":{"$field":"[0].amount"}}` | `{"firstAmount":10}` |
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

### Reusable definitions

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
        "$compare": {
          "value": { "$param": "quantity" },
          "op": "<",
          "to": { "$param": "reorderAt" }
        }
      }
    }
  },
  "query": {
    "$filter": {
      "items": { "$field": "$$ROOT" },
      "where": {
        "$call": {
          "name": "needsReorder",
          "args": {
            "quantity": { "$field": "quantity" },
            "reorderAt": { "$field": "reorderAt" }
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
      "value": { "$field": "shippedAt" },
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
- **Several arguments:** the word takes an object of named arguments. `{ "$divide": { "dividend": <expr>, "divisor": <expr> } }`
- **A list of arguments:** the word takes a list expression. `{ "$sum": [<expr>, <expr>] }`
- **A plain string, number, boolean, or null** is a literal wherever an expression goes. `$const` is only needed for a literal list or object.
- **An array** is a list. In a mapping, it's also how repeated elements are written.
- **An object without a `$` key** constructs an object. Each key names a property in the result.

## Missing values and errors

A lookup of an absent field produces no value. Object expressions omit properties whose expressions produce no value. Present values pass through unchanged, including JSON `null`, an empty string, and an empty array. A missing array item becomes `null` so the array keeps its positions.

| Expression | Input | Result |
|---|---|---|
| `{"code":{"$field":"sku"}}` | `{}` | `{}` |
| `{"code":{"$field":"sku"}}` | `{"sku":null}` | `{"code":null}` |
| `[{"$field":"sku"}]` | `{}` | `[null]` |
| `{"$field":"sku"}` | `{}` | No result |

Operators can apply a blank-value rule independently of how objects are built. The proposed rule treats missing values, `null`, empty strings, and empty arrays as blank. For example, `$sum` skips blank entries. `$exists` checks presence, independently of blank-value rules. An explicit null, an empty string, array, or object, zero, and false are all present. An invalid operation, such as dividing by zero or calling an unknown transform, produces an error with its location in the query.

## Paths

```json
{ "$field": "warehouse.address.state" }
```

- A path is field names joined by `.`, read from the current scope.
- A path never crosses a list. `[i]` selects one item and the path can go on (`sites[0].name`, `codes[-1]`); `[start:stop]` selects a range, which is a list, so it ends the path (`sites[1:]`).
- Use `$each` to map a list's items: `{ "$each": { "items": { "$field": "lines" }, "map": { "$field": "amount" } } }`.
- `$each`, `$filter`, and `$sort` open a scope per item. Their `items` expressions are evaluated in the enclosing scope, and `map`, `where`, and `by` are evaluated in each item's scope.

**Scope references.** A plain field path reads from the current scope. A named scope can also be used alone to read that entire value, or followed by path steps to read part of it.

| Reference | Reads |
|---|---|
| `$$CURRENT` | The current value. It starts as the input and becomes the current item inside `$each`, `$filter`, or `$sort`. |
| `$$ROOT` | The original input, including from inside a nested `$each`, `$filter`, or `$sort`. |
| `$$TARGET` | The output values in a query that supports target references. |

- The evaluator leaves its input unchanged.
- `$$THIS` and `$$PARENT` are reserved.
- A bracketed, quoted step can read a field literally named like a scope, such as `["$$TARGET"]`.
- Field references use `{"$field": …}`. A plain string is a literal.

**Proposed output dependencies.** A query that declares `target-references`
in `requires.features` can use `$$TARGET` to read calculated output fields.
Evaluate a field's dependencies before evaluating the field itself, independent
of JSON key order. A cyclic dependency is an evaluation error. The
[invoice examples](fixtures/evaluation/proposed/README.md) illustrate a chain
and a cycle. The scope of target references inside nested objects and collections
still needs a decision.

## Vocabulary

| Word | Argument | Result |
|---|---|---|
| `$field` | path | The value at the path |
| `$const` | any JSON | That value |
| `$position` | `{ start?, step?, format? }` | The current item's position, `start + index × step`, as `number`, `letter`, or `roman` |
| `$compare` | `{ value, op, to }` | Whether `value op to` holds. `op` is one of `=`, `!=`, `<`, `<=`, `>`, `>=`, `in` (`to` is a list), or `contains` (`value` is a list) |
| `$exists` | expr | Whether the expression produces a value, including null or empty values |
| `$and`, `$or` | An expression that evaluates to a list of booleans | Whether every or any entry is true, respectively |
| `$not` | expr | Whether the entry doesn't hold |
| `$when` | `{ condition, then, else? }` | The selected branch, or no value when the condition is blank or false with no `else` |
| `$match` | `{ value, case, default? }` | The entry for the value, keyed as JSON writes it |
| `$sum` | list | The sum of the entries |
| `$subtract` | `{ from, amounts }` | `from` minus each amount |
| `$multiply` | list | The product |
| `$divide` | `{ dividend, divisor }` | The quotient. Division by zero is an error |
| `$round` | `{ value, places? }` | Rounded half up to `places` (default 0) |
| `$count` | An expression that evaluates to a list | The array length, including entries that are null or empty |
| `$each` | `{ items, map? }` | A list: `map` once per item, in its scope, or the items themselves |
| `$filter` | `{ items, where }` | The original items for which `where` evaluates to true, in input order |
| `$sort` | `{ items, by?, order? }` | A newly ordered list. Evaluate `by` in each item's scope or use the item itself. Order defaults to `asc` and equal keys keep their input order. |
| `$transform` | `{ name, value, params? }` | The value, changed by a transform the program registered |

`$position` is only available in the mapping expression of an enclosing
`$each`. The index is zero-based and belongs to the list that `$each`
iterates. For example, if `$each` takes the result of `$filter`, the first
remaining item has index zero. A filter predicate, sort key, or root
expression has no position of its own. See the
[lettered activity rows fixture](fixtures/evaluation/proposed/letter-activity-rows/README.md).

To count only matching items, pass a `$filter` expression to `$count`.

`$each`, `$filter`, and `$sort` preserve an empty input array as an empty result, and a missing source produces no value. A missing `$filter` predicate excludes the item. A present predicate must be Boolean. `$and` of an empty array is true, and `$or` of an empty array is false.

The draft `$sort` supports one key per item. Keys must be all numbers or all strings. Numbers sort numerically and strings sort by Unicode code point. Missing keys, null keys, and mixed key types produce an error. An empty list returns an empty list. A global sort may need the full collection before it can return a result.

Arithmetic is intended to use exact decimal values. A numeric input can be represented as a JSON number or, where an operator accepts it, as a decimal string to preserve precision.

Applications register named transforms used by `$transform`. The query stores the transform name and its arguments so it can be saved and reused.

## Authoring and validation

A query can be written directly as JSON or generated by the [TypeSpec library](packages/typespec). The library provides expression templates and checks source paths, item scopes, and compatibility with target types. The [serialized vocabulary](packages/typespec/lib/vocabulary.tsp) drives the JSON Schema. [Shared fixtures](fixtures) exercise implementations across runtimes.

A future TypeSpec emitter feature could use `@typespec/versioning` to emit one
query artifact per supported application revision and populate each artifact's
`metadata.version` from that revision. For now, authors set `metadata.version`
explicitly when they want to record a query revision. The emitted
`commonQueryVersion` independently identifies the grammar the runtime should use.

## Open design work

- Input field paths match parsed keys exactly. Serialized query fields such as `commonQueryVersion` use the same spelling across languages. As a future consideration, callers may want an explicit step for converting key styles such as camelCase and snake_case at the data boundary. Any such conversion needs a rule for collisions, for example when both `userId` and `user_id` occur.
- Object exclusion (`$exclude`) is deferred.
- Grouping is a planned collection operation. Its syntax and behavior are still under discussion.
- Named definitions and their call syntax are designed in [Saved query documents](#saved-query-documents). Their schemas, reference resolution, and runtime implementation are deferred.
- Emitting multiple independent results is deferred. A query can return a collection, and a caller can consume that collection incrementally.
