# Index rows by a field

[TypeSpec source](query.tsp)

Use each row's SKU as an output key. The example has unique keys. Duplicate-key behavior would need its own decision.

## Input

```json
[
  {"sku": "A123", "quantity": 4},
  {"sku": "B456", "quantity": 12}
]
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Index rows by a field"},
  "requires": {
    "transforms": {
      "index-by": {
        "value": {
          "type": "array",
          "items": {"type": "object"}
        },
        "params": {
          "key": {"type": "string"},
          "value": {"type": "string"},
          "onDuplicate": {
            "enum": ["error"]
          }
        }
      }
    }
  },
  "query": {
    "$transform": {
      "name": "index-by",
      "value": {"$field": "$$ROOT"},
      "params": {"key": "sku", "value": "quantity", "onDuplicate": "error"}
    }
  }
}
```

## Expected output

```json
{"A123": 4, "B456": 12}
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.
