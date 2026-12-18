---
title: Proposed vocabulary
description: Preview grammar under discussion and reserved language features.
---

CommonQuery's vocabulary evolves through design proposals and experimental
implementations. The [expression catalog](/expressions/) describes handlers
available in the bundled runtimes, and [paths and scopes](/paths/) covers
scope accessors.

| Status | Meaning |
| --- | --- |
| Reserved | A name set aside for future use. |
| Proposed | Draft syntax and semantics under discussion. |
| Experimental | An implementation exists, but its behavior may change. |
| Stable | A supported feature with compatibility guarantees. |
| Deprecated | A supported feature intended for removal. |

Use the supported [lookup expression](/expressions/lookup/) for dynamic
dictionary access and [`$$INDEX`](/paths/#available-accessors) for collection
positions.

## Composition

The following proposed expressions have been explored in runtime
prototypes. Their syntax and behavior may change.

### Pipe

**Proposed**

Each stage of `$pipe` receives the previous stage's result as its
current value. The original input remains accessible with `$$INPUT`.

```json
{
  "$pipe": [
    {"$get": "lines"},
    {"$count": {"$get": "$$CURRENT"}}
  ]
}
```

### Merge

**Proposed**

`$merge` combines objects. The prototype uses a shallow overlay in
which later entries replace earlier entries with the same key.

```json
{
  "$merge": [
    {"$get": "$$INPUT"},
    {"status": "approved"}
  ]
}
```

## Named definitions and calls

**Proposed**

Reusable named query definitions would accept named parameters. A
`$call` would evaluate arguments and invoke a named definition, while
`$param` would read an argument inside its body. This would make shared
subexpressions reusable across queries.

## Further design work

- Explicit decimal interpretation with `$is.as` is already
  [experimental](/expressions/is/). Date and datetime interpretations
  and typed sorting are proposed.
- `$cast` is a proposed direction for explicit value
  conversion. Standard transforms are another option.
- Named scope bindings, grouped collections and object exclusion have
  been discussed. Their syntax remains open.
