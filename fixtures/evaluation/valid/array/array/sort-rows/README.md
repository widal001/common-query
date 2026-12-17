# Sort rows by a field

[TypeSpec source](query.tsp)

Return rows in ascending quantity order. `$sort` uses the quantity computed in each row's scope. A global sort may require materializing the collection.

## Input

```json
[
  {"sku": "A123", "quantity": 12},
  {"sku": "B456", "quantity": 4}
]
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Sort rows by a field"
  },
  "requires": {
    "features": [
      "sort"
    ]
  },
  "query": {
    "$sort": {
      "items": {
        "$get": "$$INPUT"
      },
      "by": [
        {
          "value": {
            "$get": "quantity"
          }
        }
      ]
    }
  }
}
```

## Expected output

```json
[
  {"sku": "B456", "quantity": 4},
  {"sku": "A123", "quantity": 12}
]
```
