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
  "metadata": {
    "title": "Classify mixed values"
  },
  "query": {
    "$each": {
      "items": {
        "$get": "$$INPUT"
      },
      "return": {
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
```

## Expected output

```json
[true, false, false, true, false]
```
