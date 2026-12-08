# Remove a key at any depth

[TypeSpec source](query.tsp)

Remove internal notes from a report and from each nested row without changing array positions.

## Input

```json
{
  "internalNotes": "draft",
  "rows": [
    {"id": "A", "internalNotes": "check"},
    {
      "id": "B",
      "detail": {"internalNotes": "review", "count": 2}
    }
  ]
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Remove a key at any depth"
  },
  "requires": {
    "transforms": {
      "remove-key-recursive": {
        "value": true,
        "params": {
          "key": {"type": "string"}
        }
      }
    }
  },
  "query": {
    "$transform": {
      "name": "remove-key-recursive",
      "value": {"$field": "$$ROOT"},
      "params": {"key": "internalNotes"}
    }
  }
}
```

## Expected output

```json
{
  "rows": [
    {"id": "A"},
    {
      "id": "B",
      "detail": {"count": 2}
    }
  ]
}
```

## jq reference

```jq
walk(if type == "object" then del(.internalNotes) else . end)
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.

This example calls for an operation that visits the descendants of a value. It leaves open whether that belongs in the core or in a named transform.
