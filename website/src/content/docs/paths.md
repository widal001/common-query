---
title: Paths and scopes
description: Read fields from the current item, the original input, and planned reference data.
---

Use [`$get`](/expressions/get/) to read a value from a scope. A plain path
starts at the current value. A scope accessor changes where the path starts.

## Available accessors

| Accessor | Value |
| --- | --- |
| `$$INPUT` | The complete input supplied by the caller. |
| `$$CURRENT` | The current item in a collection expression, or the input at the outermost scope. |
| `$$INDEX` | Zero-based position in the innermost collection. Missing outside a collection. |

For example, given input:

```json
{
  "warehouse": "Boston",
  "lines": [{"sku": "A123"}, {"sku": "B456"}]
}
```

This expression reads each item's SKU, the original warehouse, and the
position in the list:

```json
{
  "$each": {
    "items": {"$get": "lines"},
    "return": {
      "sku": {"$get": "sku"},
      "warehouse": {"$get": "$$INPUT.warehouse"},
      "index": {"$get": "$$INDEX"}
    }
  }
}
```

```json
[
  {"sku": "A123", "warehouse": "Boston", "index": 0},
  {"sku": "B456", "warehouse": "Boston", "index": 1}
]
```

The `items` argument of `$each`, `$filter` and `$sort` is evaluated in
the enclosing scope. Their `return`, `where` and sort key expressions
are evaluated in each item's scope. Nested collections update
`$$CURRENT` and `$$INDEX`, while `$$INPUT` stays the same.

## Path syntax

| Path | Reads |
| --- | --- |
| `address.city` | Nested field. |
| `lines[0].sku` | Field on the first item. |
| `lines[-1].sku` | Field on the last item. |
| `["A.1"]` | A single key containing a period. |
| `query.$field` | A key containing a literal dollar sign. |
| `["$$INPUT"]` | A literal key named like an accessor. |

Scope names have special meaning only at the beginning of a path.
Use `$each` to traverse an array. Use `$filter` with `$$INDEX` to select
a range of positions. Missing paths produce no value, and explicit null
remains null.

## Proposed and reserved accessors

These names are documented so authors can understand the direction of
the grammar. They are unavailable in the bundled runtimes today.

| Accessor | Status | Intended value |
| --- | --- | --- |
| `$$TARGET` | Proposed | Previously calculated fields of the output, with dependencies resolved before evaluation. |
| `$$DATA` | Reserved | Reference data supplied by the caller, separate from the input. |
| `$$DOCUMENT` | Reserved | Data and metadata stored with the query document. |
| `$$PARENT` | Reserved | Possible enclosing item scope. |
| `$$THIS` | Reserved | Set aside for future scope semantics. |

The reserved `$$DATA` and `$$DOCUMENT` references could make reusable
lookup tables available without copying them into every expression:

```json
{
  "$lookup": {
    "value": {"$get": "status"},
    "in": {"$get": "$$DATA.statusLabels"}
  }
}
```

The host would supply the reference data. A query could instead carry
its own versioned table and read it with
`$$DOCUMENT.constants.statusLabels`. A dedicated `$$CONSTANTS`
accessor is another deferred design option.

The proposed `$$TARGET` accessor would allow a calculated result to
refer to another output field. Queries would declare the
`target-references` capability, and circular dependencies would be
evaluation errors. The semantics of nested target scopes are still
open.

See [proposed vocabulary](/proposals/) for other features in design.
