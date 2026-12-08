# Rename a key and keep unknown fields

[TypeSpec source](query.tsp)

Rename one field and preserve every other field, including ones the author did not know about. Explicit projection can rename known fields. This example asks whether the language should also support changing an object in place conceptually, while still returning a new object.

## Input

```json
{
  "item_code": "A123",
  "lot": "L2",
  "notes": null
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Rename a key and keep unknown fields"
  },
  "requires": {
    "transforms": {
      "rename-key": {
        "value": {"type": "object"},
        "params": {
          "from": {"type": "string"},
          "to": {"type": "string"},
          "onCollision": {
            "enum": ["error"]
          }
        }
      }
    }
  },
  "query": {
    "$transform": {
      "name": "rename-key",
      "value": {"$field": "$$ROOT"},
      "params": {"from": "item_code", "to": "sku", "onCollision": "error"}
    }
  }
}
```

## Expected output

```json
{
  "sku": "A123",
  "lot": "L2",
  "notes": null
}
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.
