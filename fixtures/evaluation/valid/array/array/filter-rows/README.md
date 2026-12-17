# Filter rows

[TypeSpec source](query.tsp)

Keep rows with quantity below 10. `$filter` evaluates its predicate in each row's scope and preserves surviving row order.

## Input

```json
[
  {"item_code": "A123", "quantity": 4},
  {"item_code": "B456", "quantity": 12}
]
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Filter rows"
  },
  "requires": {
    "features": [
      "filter"
    ]
  },
  "query": {
    "$filter": {
      "items": {
        "$get": "$$INPUT"
      },
      "where": {
        "$is": {
          "left": {
            "$get": "quantity"
          },
          "operator": "lt",
          "right": 10
        }
      }
    }
  }
}
```

## Expected output

```json
[
  {"item_code": "A123", "quantity": 4}
]
```
