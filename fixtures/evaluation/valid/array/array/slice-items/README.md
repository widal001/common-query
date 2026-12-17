# Take a range of array items

[TypeSpec source](query.tsp)

Keep indices 1 and 2 by filtering on the zero-based index. The upper bound is exclusive.

## Input

```json
["a", "b", "c", "d"]
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Take a range of array items"
  },
  "query": {
    "$filter": {
      "items": {
        "$get": "$$INPUT"
      },
      "where": {
        "$and": [
          {
            "$is": {
              "left": {
                "$get": "$$INDEX"
              },
              "operator": "gte",
              "right": 1
            }
          },
          {
            "$is": {
              "left": {
                "$get": "$$INDEX"
              },
              "operator": "lt",
              "right": 3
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
["b", "c"]
```
