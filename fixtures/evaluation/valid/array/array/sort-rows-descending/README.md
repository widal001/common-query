# Sort rows descending and preserve ties

[TypeSpec source](query.tsp)

Show higher-stock items first. Rows with equal quantities keep their original relative order.

## Input

```json
[
  {"sku": "A123", "quantity": 4},
  {"sku": "B456", "quantity": 9},
  {"sku": "C789", "quantity": 9}
]
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Sort rows descending and preserve ties"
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
          },
          "order": "desc"
        }
      ]
    }
  }
}
```

## Expected output

```json
[
  {"sku": "B456", "quantity": 9},
  {"sku": "C789", "quantity": 9},
  {"sku": "A123", "quantity": 4}
]
```
