# Turn object entries into rows

[TypeSpec source](query.tsp)

Turn dynamic keys into values. The fixture uses one key so the conversion does not depend on object key order.

## Input

```json
{"east": 12}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Turn object entries into rows"
  },
  "requires": {
    "transforms": {
      "object-entries": {
        "value": {"type": "object"},
        "params": {
          "keyField": {"type": "string"},
          "valueField": {"type": "string"}
        }
      }
    }
  },
  "query": {
    "$transform": {
      "name": "object-entries",
      "value": {"$field": "$$ROOT"},
      "params": {"keyField": "warehouse", "valueField": "quantity"}
    }
  }
}
```

## Expected output

```json
[
  {"warehouse": "east", "quantity": 12}
]
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.
