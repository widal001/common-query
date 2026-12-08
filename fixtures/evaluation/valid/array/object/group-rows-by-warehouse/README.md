# Group rows by warehouse

[TypeSpec source](query.tsp)

Total quantities per warehouse. The keys come from the input, so a fixed object expression does not express this. Grouping or dynamic object construction needs a grammar decision.

## Input

```json
[
  {"warehouse": "east", "quantity": 4},
  {"warehouse": "west", "quantity": 8},
  {"warehouse": "east", "quantity": 3}
]
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Group rows by warehouse"},
  "requires": {
    "transforms": {
      "group-sum": {
        "value": {
          "type": "array",
          "items": {"type": "object"}
        },
        "params": {
          "key": {"type": "string"},
          "amount": {"type": "string"}
        }
      }
    }
  },
  "query": {
    "$transform": {
      "name": "group-sum",
      "value": {"$field": "$$ROOT"},
      "params": {"key": "warehouse", "amount": "quantity"}
    }
  }
}
```

## Expected output

```json
{"east": 7, "west": 8}
```

The named transforms are supplied by the calling application. Their expected input and parameters are declared in the saved query.
