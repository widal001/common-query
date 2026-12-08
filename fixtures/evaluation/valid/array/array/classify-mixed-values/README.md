# Classify mixed values

[TypeSpec source](query.tsp)

Mark each decoded value as populated for this import. The example explicitly excludes null, empty strings, and empty arrays while preserving item positions.

## Input

```json
[
  0,
  "",
  null,
  {"quantity": 0},
  []
]
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {"title": "Classify mixed values"},
  "query": {
    "$each": {
      "items": {"$field": "$$ROOT"},
      "map": {
        "$and": [
          {
            "$exists": {"$field": "$$CURRENT"}
          },
          {
            "$compare": {
              "value": {"$field": "$$CURRENT"},
              "op": "!=",
              "to": null
            }
          },
          {
            "$compare": {
              "value": {"$field": "$$CURRENT"},
              "op": "!=",
              "to": ""
            }
          },
          {
            "$compare": {
              "value": {"$field": "$$CURRENT"},
              "op": "!=",
              "to": []
            }
          }
        ]
      }
    }
  }
}
```

## Expected output

```json
[true, false, false, true, false]
```
