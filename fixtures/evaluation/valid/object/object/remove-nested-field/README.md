# Remove a field and keep the rest

[TypeSpec source](query.tsp)

Remove a customer email from an export while preserving the rest of the record.

## Input

```json
{
  "id": "O1",
  "customer": {"name": "Lee", "email": "example@example.com"},
  "note": null
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Remove a field and keep the rest"
  },
  "requires": {
    "transforms": {
      "remove-path": {
        "value": {"type": "object"},
        "params": {
          "path": {
            "type": "array",
            "items": {
              "anyOf": [
                {"type": "string"},
                {"type": "integer"}
              ]
            }
          }
        }
      }
    }
  },
  "query": {
    "$transform": {
      "name": "remove-path",
      "value": {"$field": "$$ROOT"},
      "params": {
        "path": ["customer", "email"]
      }
    }
  }
}
```

## Expected output

```json
{
  "id": "O1",
  "customer": {"name": "Lee"},
  "note": null
}
```

## jq reference

```jq
del(.customer.email)
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.

An object update should produce a new object and preserve unrelated fields, including explicit nulls.
