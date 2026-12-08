# Count nonblank mixed values

[TypeSpec source](query.tsp)

Define populated values for this report as present, non-null, and neither an empty string nor an empty array. Filter using those conditions, then count the remaining positions. Zero and false still count.

## Input

```json
[
  0,
  false,
  null,
  "",
  [],
  {"sku": "A123"}
]
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Count nonblank mixed values"
  },
  "requires": {
    "features": ["filter"]
  },
  "query": {
    "$count": {
      "$filter": {
        "items": {"$field": "$$ROOT"},
        "where": {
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
}
```

## Expected output

```json
3
```
