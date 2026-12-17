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
    "features": [
      "filter"
    ]
  },
  "query": {
    "$count": {
      "$filter": {
        "items": {
          "$get": "$$INPUT"
        },
        "where": {
          "$and": [
            {
              "$exists": {
                "$get": "$$CURRENT"
              }
            },
            {
              "$not": {
                "$is": {
                  "left": {
                    "$get": "$$CURRENT"
                  },
                  "operator": "eq",
                  "right": null
                }
              }
            },
            {
              "$not": {
                "$is": {
                  "left": {
                    "$get": "$$CURRENT"
                  },
                  "operator": "eq",
                  "right": ""
                }
              }
            },
            {
              "$not": {
                "$is": {
                  "left": {
                    "$get": "$$CURRENT"
                  },
                  "operator": "eq",
                  "right": []
                }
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
